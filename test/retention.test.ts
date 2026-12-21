import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { Store } from "../src/store.js";
import { localToEpoch } from "../src/time.js";
import { firstName } from "../src/retention.js";
import type { Order } from "../src/types.js";
import { NOW, TZ } from "./helpers.js";

const DAY = 86_400_000;
const id = "web:privacy";
const email = "private@example.com";
const order = (override: Partial<Order> = {}): Omit<Order, "id"> => ({
  waId: id, name: "Ramesh Kumar", status: "ready", createdAt: NOW - 12 * DAY, pickup: "2026-09-22T18:00",
  notes: "Call " + email, flags: ["Free text " + email],
  items: [{ id: "bagara_chicken_fry", name: "Bagara Rice", qty: 1, pack: "single", amt: 15 }],
  ...override,
});

function seed(s: Store) {
  s.upsertCustomer(id, "Ramesh Kumar", email);
  s.createWebSession("session-hash", id, NOW - DAY);
  s.updateCustomer(id, { profile: email });
  s.addMessage(id, "cust", email, NOW - 1000);
  s.putDraft(id, { items: [], customer_name: "Ramesh Kumar", notes: email, readback_hash: null, pickup_local: null, stage: "collecting" });
}

test("privacy: keep only a first name and reject contacts in legacy name fields", () => {
  for (const [input, expected] of [["Ramesh Kumar", "Ramesh"], ["లక్ష్మి రావు", "లక్ష్మి"], ["M. Kiran", "M."],
    ["Anne-Marie", "Anne-Marie"], ["O’Neill", "O’Neill"], [email, "Guest"], ["+15195550142", "Guest"], ["", "Guest"]] as const) {
    assert.equal(firstName(input), expected);
  }
});

test("privacy: actual pickup triggers two deadlines, sales and reviews survive restarts", () => {
  const dir = mkdtempSync(join(tmpdir(), "order-privacy-"));
  const path = join(dir, "orders.db");
  let s = new Store(path);
  try {
    seed(s);
    const o = s.insertOrder(order());
    assert.equal(s.markSeen(id + ":r1", NOW), true);
    s.markSeen(id + "2:r1", NOW);
    const alert = s.insertAlert({ waId: id, cust: "Ramesh", note: email, orderId: o.id, createdAt: NOW });
    s.markAlertDone(alert.id);
    s.setOrderStatus(o.id, "done", false, NOW);
    s.submitReview(id, o.id, 5, "Loved it!", "Annapurna guest", NOW);
    const reviewId = s.listReviews()[0]!.id;
    s.moderateReview(reviewId, "publish");
    s.setReviewReply(reviewId, "Thanks!", NOW);
    const reviews = s.listReviews(true);
    s.addMessage(id, "cust", "Thank you!", NOW + 2 * DAY - 2000);
    s.runRetention(NOW + 2 * DAY - 1);
    assert.equal(s.getCustomer(id)?.contact, email);
    assert.equal(s.getOrder(o.id)?.notes, o.notes);
    s.close();
    s = new Store(path);
    assert.deepEqual(s.runRetention(NOW + 2 * DAY), { contacts: 1, archived: 1, names: 0 });
    assert.equal(s.getCustomer(id), undefined);
    assert.equal(s.findWebSession("session-hash", NOW + 2 * DAY, 60 * DAY), undefined);
    assert.equal(s.getDraft(id), null);
    assert.deepEqual(s.listAlerts(), []);
    assert.deepEqual(s.getMessages(id), []);
    assert.deepEqual(s.ordersFor(id), []);
    assert.equal(s.markSeen(id + "2:r1", NOW), false);
    const db = new DatabaseSync(path, { readOnly: true });
    try {
      assert.equal(db.prepare("SELECT count(*) n FROM seen WHERE message_id = ?").get(id + ":r1")?.n, 0);
      assert.equal(db.prepare("SELECT closed_at FROM orders").get()?.closed_at, NOW);
    } finally { db.close(); }
    const archived = { ...o, status: "done", name: "Ramesh", waId: "archived:" + o.id, contactCleared: true, flags: [], notes: "" };
    assert.deepEqual(s.getOrder(o.id), archived);
    assert.deepEqual(s.runRetention(NOW + 30 * DAY - 1), { contacts: 0, archived: 0, names: 0 });
    assert.equal(s.getOrder(o.id)?.name, "Ramesh");
    assert.deepEqual(s.runRetention(NOW + 30 * DAY), { contacts: 0, archived: 0, names: 1 });
    assert.deepEqual(s.listOrders(), [{ ...archived, name: "Guest" }]);
    assert.deepEqual(s.listReviews(true), reviews);
    assert.deepEqual(s.runRetention(NOW + 50 * DAY), { contacts: 0, archived: 0, names: 0 });
  } finally { s.close(); rmSync(dir, { recursive: true, force: true }); }
});

test("privacy: an open order, unresolved alert or in-flight request protects shared customer data", () => {
  const s = new Store(":memory:");
  try {
    seed(s);
    const a = s.insertOrder(order({ status: "hold" }));
    const b = s.insertOrder(order());
    s.setOrderStatus(b.id, "done", false, NOW);
    for (const status of ["hold","cook","ready"] as const) {
      s.setOrderStatus(a.id, status, false, NOW);
      assert.equal(s.runRetention(NOW + 4 * DAY).contacts, 0);
      assert.equal(s.getCustomer(id)?.contact, email);
    }
    s.setOrderStatus(a.id, "done", false, NOW + 4 * DAY);
    assert.equal(s.runRetention(NOW + 6 * DAY - 1).contacts, 0);
    const alert = s.insertAlert({ waId: id, cust: "Ramesh", orderId: null, note: "Unresolved", createdAt: NOW });
    assert.equal(s.runRetention(NOW + 7 * DAY).contacts, 0);
    s.markAlertDone(alert.id);
    assert.equal(s.runRetention(NOW + 7 * DAY, new Set([id])).contacts, 0);
    assert.equal(s.runRetention(NOW + 7 * DAY).archived, 2);
    s.runRetention(NOW + 30 * DAY);
    assert.equal(s.getOrder(b.id)?.name, "Guest");
    assert.equal(s.getOrder(a.id)?.name, "Ramesh");
    s.runRetention(NOW + 34 * DAY);
    assert.equal(s.getOrder(a.id)?.name, "Guest");
  } finally { s.close(); }
});

test("privacy: weekly plan uses final local pickup across DST, single-day and cancelled orders use actual closure", () => {
  const monday = "2026-11-02T13:00";
  const friday = "2026-10-30T13:00";
  const at = localToEpoch(friday, TZ);
  const final = localToEpoch("2026-11-05T13:00", TZ);
  for (const scenario of ["plan", "single", "cancelled"] as const) {
    const s = new Store(":memory:");
    try {
      seed(s);
      const single = scenario === "single";
      const o = s.insertOrder(order({ pickup: scenario === "cancelled" ? monday : friday,
        items: [{ id: single ? "full_meal_day" : "plan_full", name: "Meal", qty: 2, pack: single ? "single" : "plan", amt: 90 }] }));
      s.setOrderStatus(o.id, scenario === "cancelled" ? "cancelled" : "done", false, at);
      s.putSettings({ ...s.getSettings(), days: [1] });
      const anchor = scenario === "plan" ? final : at;
      assert.equal(s.runRetention(anchor + 2 * DAY - 1).contacts, 0, scenario);
      assert.equal(s.runRetention(anchor + 2 * DAY).contacts, 1, scenario);
      assert.equal(s.runRetention(anchor + 30 * DAY).names, 1, scenario);
    } finally { s.close(); }
  }
});

test("privacy: inactive chats, including manual deletion and no first message, expire independently", () => {
  const s = new Store(":memory:");
  try {
    seed(s);
    s.addMessage(id, "owner", "Hello", NOW + DAY);
    s.upsertCustomer("web:empty", "Asha", email);
    s.createWebSession("empty", "web:empty", NOW);
    s.upsertCustomer("web:deleted", "Asha", email);
    s.createWebSession("deleted", "web:deleted", NOW);
    s.deleteCustomerChat("web:deleted", NOW);
    s.findWebSession("empty", NOW + DAY, 60 * DAY);
    assert.equal(s.runRetention(NOW + 2 * DAY).contacts, 2);
    assert.equal(s.getCustomer(id)?.contact, email);
    assert.equal(s.ownerChatDeleted("web:deleted"), false);
    assert.equal(s.runRetention(NOW + 3 * DAY).contacts, 1);
    assert.equal(s.listCustomers().length, 0);
  } finally { s.close(); }
});

test("privacy: preserve custom sale amount but remove verbatim request from the item label", () => {
  const s = new Store(":memory:");
  try {
    seed(s);
    const o = s.insertOrder(order({ items: [{ id: "custom:123", name: "Need 15 meals, call " + email, qty: 15, amt: 120, pack: "single" }] }));
    s.setOrderStatus(o.id, "done", false, NOW);
    s.runRetention(NOW + 2 * DAY);
    assert.deepEqual(s.getOrder(o.id)?.items, [{ ...o.items[0], name: "Custom catering order" }]);
    assert.doesNotMatch(JSON.stringify(s.listOrders()), /private@example|Kumar/i);
  } finally { s.close(); }
});

test("privacy: old orders use matching lifecycle evidence or a single migration grace period", () => {
  const s = new Store(":memory:");
  try {
    const past = NOW - 40 * DAY;
    const done = s.insertOrder(order({ status: "done", createdAt: past }));
    const cancel = s.insertOrder(order({ waId: "web:cancel", status: "cancelled", createdAt: past }));
    const unknown = s.insertOrder(order({ waId: "web:unknown", status: "done", createdAt: past }));
    s.addMessage(id, "agent", "Thank you for your order, Ramesh! Enjoy your food.", past + DAY);
    s.addMessage("web:cancel", "agent", "Sorry, order #" + cancel.id + " has been cancelled.\nSold out", past + DAY);
    s.runRetention(NOW);
    assert.equal(s.getOrder(done.id)?.name, "Guest");
    assert.equal(s.getOrder(cancel.id)?.name, "Guest");
    assert.equal(s.getOrder(unknown.id)?.contactCleared, undefined);
    s.runRetention(NOW + DAY);
    assert.equal(s.runRetention(NOW + 2 * DAY).archived, 1);
    assert.equal(s.getOrder(unknown.id)?.name, "Ramesh");
    assert.equal(s.runRetention(NOW + 30 * DAY).names, 1);
  } finally { s.close(); }
});

test("privacy: migration from pre-retention SQLite rolls back a partial cleanup and safely retries", () => {
  const dir = mkdtempSync(join(tmpdir(), "legacy-orders-"));
  const path = join(dir, "orders.db");
  let s: Store | undefined;
  try {
    const legacy = new DatabaseSync(path);
    try {
      legacy.exec(`
        CREATE TABLE customers (wa_id TEXT PRIMARY KEY, name TEXT NOT NULL DEFAULT '', contact TEXT NOT NULL DEFAULT '',
          profile TEXT NOT NULL DEFAULT '', uncertain_streak INTEGER NOT NULL DEFAULT 0);
        CREATE TABLE orders (id INTEGER PRIMARY KEY AUTOINCREMENT, wa_id TEXT NOT NULL, name TEXT NOT NULL,
          items TEXT NOT NULL, pickup TEXT, flags TEXT NOT NULL, status TEXT NOT NULL, notes TEXT NOT NULL, created_at INTEGER NOT NULL);
        CREATE TABLE messages (id INTEGER PRIMARY KEY AUTOINCREMENT, wa_id TEXT NOT NULL, who TEXT NOT NULL, text TEXT NOT NULL, ts INTEGER NOT NULL);
        INSERT INTO customers (wa_id, name, contact) VALUES ('web:old', 'Ramesh Kumar', 'legacy@example.com');
        INSERT INTO orders VALUES (33, 'web:old', 'Ramesh Kumar', '[]', NULL, '[]', 'done', 'Personal notes', 1000);
        INSERT INTO messages VALUES (12, 'web:old', 'agent', 'Thank you for your order, Ramesh! Enjoy your food.', 2000);
        CREATE TRIGGER prevent_cleanup BEFORE DELETE ON customers BEGIN SELECT RAISE(ABORT, 'test rollback'); END;
      `);
    } finally { legacy.close(); }
    s = new Store(path);
    assert.throws(() => s!.runRetention(3 * DAY), /test rollback/);
    assert.equal(s.getOrder(33)?.notes, "Personal notes");
    assert.equal(s.getCustomer("web:old")?.contact, "legacy@example.com");
    assert.equal(s.getMessages("web:old").length, 1);
    const db = new DatabaseSync(path);
    try { db.exec("DROP TRIGGER prevent_cleanup"); } finally { db.close(); }
    assert.deepEqual(s.runRetention(3 * DAY), { contacts: 1, archived: 1, names: 0 });
    assert.equal(s.getOrder(33)?.name, "Ramesh");
    assert.equal(s.getOrder(33)?.notes, "");
    assert.equal(s.getCustomer("web:old"), undefined);
    s.close();
    s = new Store(path);
    assert.equal(s.runRetention(31 * DAY).names, 1);
    assert.equal(s.getOrder(33)?.name, "Guest");
  } finally { s?.close(); rmSync(dir, { recursive: true, force: true }); }
});

test("privacy: a later order cannot keep a previous order name past day 30", () => {
  const s = new Store(":memory:");
  try {
    seed(s);
    const first = s.insertOrder(order());
    s.setOrderStatus(first.id, "done", false, NOW);
    const next = s.insertOrder(order({ createdAt: NOW + DAY, status: "hold" }));
    s.runRetention(NOW + 30 * DAY);
    assert.equal(s.getOrder(first.id)?.name, "Guest");
    assert.equal(s.getOrder(next.id)?.name, "Ramesh");
    assert.equal(s.getCustomer(id)?.contact, email);
    s.setOrderStatus(next.id, "cancelled", false, NOW + 30 * DAY);
    s.runRetention(NOW + 32 * DAY);
    assert.equal(s.getOrder(first.id)?.name, "Guest");
    assert.equal(s.getOrder(next.id)?.name, "Ramesh");
    assert.equal(s.getCustomer(id), undefined);
  } finally { s.close(); }
});
