import type { DatabaseSync } from "node:sqlite";
import { itemDays } from "./menu.js";
import { dowOfLocal, isLocalIso, localToEpoch } from "./time.js";
import type { MenuItem, OrderItem, Settings } from "./types.js";

const DAY = 86_400_000;
const CONTACT_TTL = 2 * DAY;
const NAME_TTL = 30 * DAY;

export function validNamePart(part: string): boolean {
  return /^(?:\p{L}\.|\p{L}[\p{L}\p{M}]*(?:[’'-]\p{L}[\p{L}\p{M}]*)*)$/u.test(part);
}

export function firstName(value: string): string {
  const first = value.trim().split(/\s+/, 1)[0] ?? "";
  // Legacy order labels may include contact details. Never carry those into history.
  return first.length <= 60 && validNamePart(first) ? first : "Guest";
}

/** A plan covers one local week starting at the first pickup. Quantity is people, not weeks. */
export function retentionStart(closedAt: number, status: string, pickup: string | null,
                               items: OrderItem[], settings: Settings, menu: MenuItem[]): number {
  if (status !== "done" || !isLocalIso(pickup)) return closedAt;
  const plans = items.filter(it => it.pack === "plan");
  if (!plans.length) return closedAt;
  const days = plans.flatMap(it => itemDays(menu.find(m => m.id === it.id), settings));
  const startDay = dowOfLocal(pickup);
  const offset = Math.max(0, ...days.map(day => (day + 7 - startDay) % 7));
  const date = new Date(pickup.slice(0, 10) + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + offset);
  const lastPickup = localToEpoch(date.toISOString().slice(0, 10) + pickup.slice(10), settings.tz);
  return Math.max(closedAt, lastPickup);
}

export function addRetentionColumns(db: DatabaseSync): void {
  for (const [table, columns] of [
    ["orders", ["closed_at", "retention_from", "contact_cleared_at"]],
    ["customers", ["activity_at"]],
  ] as const) {
    const existing = new Set(db.prepare(`PRAGMA table_info(${table})`).all().map(c => c.name));
    for (const col of columns) {
      if (!existing.has(col)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${col} INTEGER`);
    }
  }
  db.exec(`
    CREATE INDEX IF NOT EXISTS orders_customer_status ON orders(wa_id, status);
    CREATE INDEX IF NOT EXISTS alerts_customer_open ON alerts(wa_id, done);
    CREATE INDEX IF NOT EXISTS orders_retention ON orders(retention_from) WHERE contact_cleared_at IS NULL;
    CREATE INDEX IF NOT EXISTS names_retention ON orders(retention_from) WHERE name != 'Guest' AND status IN ('done','cancelled');
  `);
}

/** Older releases didn't write completion timestamps. Only unambiguous lifecycle
 * messages are evidence. Missing evidence starts a one-time grace period at upgrade. */
function backfill(db: DatabaseSync, now: number, settings: Settings, menu: MenuItem[]): void {
  const stamp = db.prepare("UPDATE orders SET closed_at = ?, retention_from = ? WHERE id = ?");
  const history = db.prepare("SELECT ts, text FROM messages WHERE wa_id = ? AND who = 'agent' AND ts >= ? ORDER BY ts DESC");
  const doneCount = db.prepare("SELECT count(*) AS n FROM orders WHERE wa_id = ? AND status = 'done'");
  const closed = db.prepare(`SELECT id, wa_id, created_at, pickup, items, status FROM orders
    WHERE retention_from IS NULL AND status IN ('done','cancelled')`).all();
  for (const order of closed) {
    const events = history.all(order.wa_id!, order.created_at!);
    const event = order.status === "cancelled"
      ? events.find(e => new RegExp(`^(?:Sorry, order|Order) #${order.id} has been cancelled\\b`).test(String(e.text)))
      : doneCount.get(order.wa_id!)?.n === 1
        ? events.find(e => /^Thank you for your order(?:, [^!\n]+)?! Enjoy your food\./.test(String(e.text)))
        : undefined;
    const at = event ? Number(event.ts) : now;
    const anchor = retentionStart(at, String(order.status), order.pickup as string | null,
      JSON.parse(String(order.items)), settings, menu);
    stamp.run(event ? at : null, anchor, order.id!);
  }
  // Background polling updates last_seen. Neither that nor restarting the server is a chat.
  db.prepare(`UPDATE customers SET activity_at = COALESCE(
    (SELECT MAX(ts) FROM messages m WHERE m.wa_id = customers.wa_id),
    (SELECT MAX(created_at) FROM web_sessions s WHERE s.wa_id = customers.wa_id),
    (SELECT json_extract(json,'$.at') FROM kv WHERE key = 'owner_chat_deleted:' || customers.wa_id AND json_valid(json)),
    (SELECT MAX(retention_from) FROM orders o WHERE o.wa_id = customers.wa_id), ?)
    WHERE activity_at IS NULL`).run(now);
}

/** Clear personal data atomically. The sale, order id and independently submitted
 * review stay intact. An archived order never points back to a customer or session. */
export function applyRetention(db: DatabaseSync, now: number, settings: Settings, menu: MenuItem[],
                               busy: ReadonlySet<string> = new Set()) {
  if (!Number.isSafeInteger(now) || now <= 0) throw new Error("Invalid retention clock");
  db.exec("BEGIN IMMEDIATE");
  try {
    backfill(db, now, settings, menu);
    const cutoff = now - CONTACT_TTL;
    // A chat can serve several orders. Preserve it while the kitchen still needs it.
    // Only no-order chats use inactivity. A thank-you after pickup cannot reset a deadline.
    const eligible = db.prepare(`
      WITH ids AS (
        SELECT wa_id FROM customers
        UNION SELECT wa_id FROM orders WHERE contact_cleared_at IS NULL
      )
      SELECT ids.wa_id FROM ids LEFT JOIN customers c USING(wa_id)
      WHERE (c.activity_at <= ? OR EXISTS (SELECT 1 FROM orders o WHERE o.wa_id = ids.wa_id))
        AND NOT EXISTS (SELECT 1 FROM alerts a WHERE a.wa_id = ids.wa_id AND a.done = 0)
        AND NOT EXISTS (SELECT 1 FROM orders o WHERE o.wa_id = ids.wa_id
          AND (o.status NOT IN ('done','cancelled') OR o.retention_from IS NULL OR o.retention_from > ?))
    `).all(cutoff, cutoff);
    const orders = db.prepare("SELECT id, name, items FROM orders WHERE wa_id = ? AND contact_cleared_at IS NULL");
    const archive = db.prepare(`UPDATE orders SET wa_id = 'archived:' || id, name = ?, notes = '',
      flags = '[]', items = ?, contact_cleared_at = ? WHERE id = ?`);
    const erase = ["web_sessions", "drafts", "messages", "alerts", "customers"]
      .map(table => db.prepare(`DELETE FROM ${table} WHERE wa_id = ?`));
    const forget = db.prepare("DELETE FROM kv WHERE key = ?");
    const forgetSeen = db.prepare("DELETE FROM seen WHERE instr(message_id, ?) = 1");
    let contacts = 0;
    let archived = 0;
    for (const row of eligible) {
      const id = String(row.wa_id);
      if (busy.has(id)) continue;
      for (const order of orders.all(id)) {
        // Custom item labels can be verbatim excerpts from the original chat.
        const items = (JSON.parse(String(order.items)) as OrderItem[]).map(it =>
          it.id.startsWith("custom:") ? { ...it, name: "Custom catering order" } : it);
        archive.run(firstName(String(order.name)), JSON.stringify(items), now, order.id!);
        archived++;
      }
      for (const stmt of erase) stmt.run(id);
      forget.run("owner_chat_deleted:" + id);
      forgetSeen.run(id + ":");
      contacts++;
    }
    // Each historical order ages independently, even for a repeat customer.
    const names = db.prepare(`UPDATE orders SET name = 'Guest'
      WHERE name != 'Guest' AND status IN ('done','cancelled') AND retention_from <= ?`).run(now - NAME_TTL);
    db.exec("COMMIT");
    return { contacts, archived, names: Number(names.changes) };
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
