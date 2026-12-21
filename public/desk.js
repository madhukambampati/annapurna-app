"use strict";
const $ = (id) => document.getElementById(id);
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const CHIPS = ["What's on the menu?", "2 chicken kheema fry combos, buy 1 get 1, pickup Friday 6pm", "Full meal plan for 2 people, pickup Monday 5pm", "yes", "I want to cancel my order"];

let state = { orders: [], alerts: [], menu: [], settings: {}, storeStatus: null, customers: [], features: {}, ownerLaunchAt: 0 };
let tab = "dashboard";
let cook = null;
let chat = { waId: "", messages: [], customer: null };
let sim = { from: "+15195550101", name: "", msgs: [] };
let offerDraft = null;
let token = "";
let orderQuery = "", orderStatusFilter = "all", chatQuery = "";

function initOwnerTheme() {
  document.documentElement.setAttribute("data-theme", "light");
  try { localStorage.removeItem("annapurna-theme"); } catch { /* storage blocked */ }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", "#fffaf2");
}

try { token = localStorage.getItem("annapurna-owner") || ""; } catch { /* storage blocked */ }
initOwnerTheme();

function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === "class") el.className = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, "");
    else if (v !== false && v != null) el.setAttribute(k, v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) el.append(k.nodeType ? k : document.createTextNode(String(k)));
  return el;
}

function saveToken(t) {
  token = t;
  try { localStorage.setItem("annapurna-owner", t); } catch { /* ignore */ }
}

async function api(path, opts = {}) {
  const r = await fetch(path, { ...opts, headers: { "content-type": "application/json", ...(token ? { authorization: "Bearer " + token } : {}) } });
  if (r.status === 401) {
    showSignIn(token ? "That token was not accepted. Check it and try again." : "");
    throw new Error("Enter the owner token to open the desk.");
  }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || "Request failed (" + r.status + ")"), { status: r.status });
  return j;
}

/* ---------- sign in ---------- */
// The desk asks for the owner token on its own screen. While that screen is up nothing polls the
// server, so a missing or wrong token cannot run up the failed-attempt limit by itself.
let signedOut = false;
function showSignIn(message) {
  signedOut = true;
  document.querySelectorAll("dialog[open]").forEach(d => d.close());
  document.querySelector(".masthead").inert = true;
  document.querySelector(".stage").inert = true;
  $("signin").hidden = false;
  $("signinMsg").textContent = message || "";
  const field = $("signinToken");
  if (document.activeElement !== field) field.focus();
}
$("signin").addEventListener("submit", async (e) => {
  e.preventDefault();
  const t = $("signinToken").value.trim();
  if (!t) return;
  $("signinMsg").textContent = "";
  try {
    const r = await fetch("/api/state", { headers: { authorization: "Bearer " + t } });
    if (r.status === 401) return showSignIn("That token was not accepted. Check it and try again.");
    if (!r.ok) {
      const j = await r.json().catch(() => ({}));
      return showSignIn(j.error || "The desk could not be opened (" + r.status + ").");
    }
  } catch {
    return showSignIn("Could not reach the server. Check your connection and try again.");
  }
  saveToken(t);
  signedOut = false;
  $("signin").hidden = true;
  document.querySelector(".masthead").inert = false;
  document.querySelector(".stage").inert = false;
  $("signinToken").value = "";
  refresh();
});

function showErr(e) {
  const el = $("err");
  el.hidden = !e;
  el.textContent = e ? e.message || String(e) : "";
}

const ico = (name) => h("span", { class: "ico ico-" + name, "aria-hidden": "true" });
const money = (n) => (n == null ? "Price TBC" : "$" + Math.round(n * 100) / 100);
function weekendSpecialLine(it, order) {
  if (it.promotion === "weekend_special") return true;
  const offer = state.settings && state.settings.weekendOffer;
  if (!offer || !order || !order.pickup || it.pack !== "single" || it.amt == null) return false;
  const day = String(order.pickup).slice(0, 10);
  if (!offer.startDate || !offer.endDate || day < offer.startDate || day > offer.endDate) return false;
  const promo = (offer.items || []).find((x) => x.menuId === it.id);
  if (!promo) return false;

  // Fallback only when the promotional price is genuinely different from the regular price.
  // This avoids falsely labelling Chicken Kheema Pulao, whose regular and promo prices are both $12.
  const menuItem = (state.menu || []).find((x) => x.id === it.id);
  const expected = Number(promo.price) * Number(it.qty || 0);
  const regular = menuItem && menuItem.single != null ? Number(menuItem.single) * Number(it.qty || 0) : null;
  return Number.isFinite(expected) && Math.abs(Number(it.amt) - expected) < 0.001 &&
    (regular == null || Math.abs(expected - regular) > 0.001);
}
const label = (it, order) => weekendSpecialLine(it, order)
  ? `${it.qty} x ${it.name} (Weekend Special)`
  : it.pack === "bogo" ? `${it.qty} x ${it.name} (Buy 1 Get 1)`
  : it.pack === "plan" ? `${it.qty} x ${it.name} (${it.qty} ${it.qty > 1 ? "people" : "person"})`
  : `${it.qty} x ${it.name}`;
const totalOf = (items) => items.some((i) => i.amt == null) ? null : items.reduce((a, i) => a + i.amt, 0);
function when(p) {
  if (!p) return "No pickup time";
  const [d, t] = p.split("T");
  const dt = new Date(d + "T" + t + ":00Z");
  return dt.toLocaleDateString("en-CA", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric" }) + " · " + dt.toLocaleTimeString("en-US", { timeZone: "UTC", hour: "numeric", minute: "2-digit" });
}
const timeOf = (ts) => new Date(ts).toLocaleString("en-CA", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
function orderPlacedAt(ts, tz) {
  if (!Number.isFinite(Number(ts))) return "";
  try {
    const d = new Date(Number(ts));
    const date = d.toLocaleDateString("en-CA", { timeZone: tz || "America/Toronto", weekday: "short", month: "short", day: "numeric" });
    const time = d.toLocaleTimeString("en-US", { timeZone: tz || "America/Toronto", hour: "numeric", minute: "2-digit" });
    return date + " · " + time;
  } catch {
    return timeOf(ts);
  }
}
function localDateKey(ts, tz) {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: tz || "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ts));
  } catch {
    return new Date(ts).toISOString().slice(0, 10);
  }
}
const isWeb = (id) => String(id).startsWith("web:");

function contactLink(contact) {
  const value = contact.trim();
  const phone = value.replace(/[+().\s-]/g, "").replace(/^1(?=\d{10}$)/, "");
  const email = /^[^\s@]+@[^\s@]+$/.test(value);
  if (!email && !/^\d{10}$/.test(phone)) return value;
  const href = email ? "mailto:" + value.split("@").map(encodeURIComponent).join("@") : "tel:+1" + phone;
  return h("a", { class: "contact-link", href }, (email ? "Email " : "Call ") + value);
}

/* ---------- data ---------- */
function refreshPrivateResults(previous, closedThread) {
  if (tab === "orders") {
    const prior = new Map(previous.orders.map((o) => [o.id, o]));
    if (!state.orders.some((o) => {
      const old = prior.get(o.id);
      return old && (old.contactCleared !== o.contactCleared || old.name !== o.name || old.chatAvailable !== o.chatAvailable);
    })) return;
  } else if (tab === "chats") {
    const visible = new Set(state.customers.map((c) => c.waId));
    if (!closedThread && !previous.customers.some((c) => !visible.has(c.waId))) return;
  } else return;

  // Keep the filters mounted so unfinished searches, selection and focus survive cleanup.
  const filters = $("panel").querySelector(".owner-filters");
  const [title, , ...results] = tab === "orders" ? renderOrders() : renderChats();
  filters.previousElementSibling.replaceWith(title);
  if (tab === "chats" && chat.waId) {
    // A different customer disappeared. Keep the current conversation and unsent reply intact.
    $("panel").querySelector(".clist").replaceWith(results[0].querySelector(".clist"));
  } else {
    if (closedThread) document.body.classList.remove("chat-open-mobile");
    while (filters.nextElementSibling) filters.nextElementSibling.remove();
    filters.after(...results);
  }
}
async function refresh() {
  if (signedOut) return;
  if (!token) return showSignIn("");
  const previous = state;
  try {
    state = await api("/api/state");
    // Refresh the prep list alongside its notes when an order changes on another device.
    if (tab === "cook" && (JSON.stringify(previous.orders) !== JSON.stringify(state.orders)
        || JSON.stringify(previous.menu) !== JSON.stringify(state.menu))) cook = null;
    const schedule = document.querySelector("dialog.schedule[open]");
    if (schedule && JSON.stringify(previous.storeStatus) !== JSON.stringify(state.storeStatus)) {
      schedule.querySelector(".owner-store-status").replaceWith(scheduleCard());
    }
    showErr(null);
  } catch (e) {
    if (!signedOut) showErr(e);
    return;
  }
  const a = document.activeElement;
  if (a && $("panel").contains(a) && (a.tagName === "INPUT" || a.tagName === "TEXTAREA" || a.tagName === "SELECT")) {
    // A removed chat must disappear even while the reply box is focused.
    let closedThread = false;
    if (tab === "chats" && chat.waId && !state.customers.some((c) => c.waId === chat.waId)) {
      await loadThread(true);
      if (tab !== "chats") return;
      closedThread = !chat.waId;
    }
    refreshPrivateResults(previous, closedThread);
    renderTabs();
    return; // do not wipe a field that is being edited
  }
  if (tab === "chats" && chat.waId) await loadThread(true);
  render();
}

async function act(path, body, method = "POST") {
  try {
    await api(path, { method, body: JSON.stringify(body || {}) });
    showErr(null);
  } catch (e) {
    showErr(e);
  }
  cook = null;
  refresh();
}

/* ---------- cancel with a reason for the customer ---------- */
const CANCEL_REASONS = [
  "Sorry, this dish is sold out for that day.",
  "Sorry, we can't make it for that pickup time.",
  "Sorry, we are closed that day.",
  "Cancelled as you asked. Hope to cook for you next time!",
];
function cancelOrder(o, after) {
  const ta = h("textarea", { rows: 3, maxlength: 300, placeholder: "Message to the customer (optional)", "aria-label": "Reason for the customer" });
  const dlg = h("dialog", { class: "cancel" },
    h("h3", {}, "Cancel order #" + o.id + " for " + o.name + "?"),
    h("p", { class: "sub" }, "Tell the customer why. It is sent to their chat with the cancel message."),
    h("div", { class: "reasons" }, CANCEL_REASONS.map((r) => h("button", { type: "button", onclick: () => { ta.value = r; ta.focus(); } }, r))),
    ta,
    h("div", { class: "row" },
      h("button", { type: "button", class: "ghost", onclick: () => dlg.close() }, "Keep order"),
      h("button", { type: "button", class: "pri danger", onclick: async () => {
        dlg.close();
        await act(`/api/orders/${o.id}/status`, { status: "cancelled", reason: ta.value.trim() });
        if (after) after();
      } }, "Cancel order")));
  dlg.addEventListener("close", () => dlg.remove());
  document.body.append(dlg);
  dlg.showModal();
  ta.focus();
}

/* ---------- dashboard ---------- */
function greeting(tz) {
  let hr = new Date().getHours();
  try { hr = Number(new Intl.DateTimeFormat("en-CA", { timeZone: tz, hour: "numeric", hourCycle: "h23" }).format(new Date())); } catch { /* keep the device hour */ }
  return hr < 12 ? "morning" : hr < 17 ? "afternoon" : "evening";
}
// "Nov 11" is split so narrow phones can show just the date number under the weekday.
function dayLabel(d) {
  const m = /^(\D+?)\s*(\d+)$/.exec(String(d.label || ""));
  return m ? h("span", {}, h("i", {}, m[1] + " "), m[2]) : h("span", {}, d.label || d.date);
}
function storeButton() {
  const open = state.storeStatus?.open !== false;
  return h("button", { class: "store-pill" + (open ? "" : " closed"), title: "Manage store hours", "aria-haspopup": "dialog", onclick: openSchedule },
    open ? "Store open" : "Store closed", ico("chevron"));
}

function openSchedule() {
  const dialog = h("dialog", { class: "schedule", "aria-label": "Store hours" },
    h("button", { class: "dismiss", "aria-label": "Close store hours", onclick: () => dialog.close() }, ico("cross")),
    scheduleCard());
  dialog.addEventListener("close", () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
}

function scheduleCard() {
  const today = localDateKey(Date.now(), state.settings?.tz || "America/Toronto");
  const ss = state.storeStatus || { today, open: true, manualOpen: true, week: [] };
  const early = ss.closedReason === "before_open";
  const cutoff = ss.closedReason === "cutoff" || early;
  const openAt = ss.openLabel || "8:00 AM", closeAt = ss.cutoffLabel || "7:00 PM";
  const manualOpen = ss.manualOpen !== false;
  const setDay = (date, open) => act("/api/store-status", { date, open });
  const storeCard = h("section", { class: "owner-store-status " + (ss.open ? "is-open" : "is-closed") },
    h("div", { class: "owner-store-main" },
      h("span", { class: "owner-store-icon", "aria-hidden": "true" }, ico(ss.open ? "check" : "cross")),
      h("div", {},
        h("small", {}, "Store status"),
        h("strong", {}, early ? "Opens at " + openAt : cutoff ? "Closed for today" : ss.open ? "Open today" : "Closed today"),
        h("span", {}, ss.open ? "Accepting orders until " + closeAt + "."
          : ss.afterHoursReviewAllowed ? "Orders after " + closeAt + " need approval for same-day pickup."
          : ss.futureOrdersAllowed ? "Customers can still order for future dates."
          : "Customers can browse the menu. New orders are paused."))),
    h("div", { class: "owner-store-actions", role: "group", "aria-label": "Open or close today" },
      h("button", { class: manualOpen ? "pri" : "ghost", disabled: manualOpen, onclick: () => setDay(ss.today, true) }, "Regular hours"),
      h("button", { class: manualOpen ? "ghost danger" : "pri danger", disabled: !manualOpen, onclick: () => setDay(ss.today, false) }, "Close full day")),
    h("div", { class: "owner-week-switches" }, (ss.week || []).map((d) => {
      const dayManualOpen = d.manualOpen !== false;
      return h("button", { class: "owner-day-switch " + (d.open ? "open" : "closed") + (d.today ? " today" : ""), onclick: () => setDay(d.date, !dayManualOpen), title: "Click to mark " + d.day + " " + (dayManualOpen ? "closed" : "open") },
        h("b", {}, String(d.day || "").slice(0,3)), dayLabel(d), h("em", {}, d.open ? "Open" : "Closed"));
    })));
  return storeCard;
}

function showOrders(status = "all", query = "") {
  orderQuery = query;
  orderStatusFilter = status;
  tab = "orders";
  render();
}

const dishImages = new Map([
  ["bagara_chicken_fry", "bagara"], ["fry_piece_pulao", "gongura"], ["kobbari_annam_fry", "kobbari"]
]);
function dishThumb(item) {
  const photo = dishImages.get(item?.id);
  return photo ? h("img", { class: "dish-thumb", alt: "", src: "/assets/" + photo + ".webp", loading: "lazy" })
    : h("span", { class: "dish-thumb" }, ico(item?.pack === "plan" || item?.kind === "plan" ? "menu" : "cook"));
}

// One point per calendar day in the store's timezone, including days with no sales.
function salesTrend(totals, today) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(today + "T12:00:00Z");
    date.setUTCDate(date.getUTCDate() - 6 + i);
    return { label: date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
      value: totals.get(date.toISOString().slice(0, 10)) || 0 };
  });
  const high = Math.max(...days.map(d => d.value), 1);
  const points = days.map((d, i) => [5 + i * 23, 53 - d.value * 45 / high]);
  const svg = (name, attrs, ...children) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", name);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    el.append(...children);
    return el;
  };
  const line = points.map(([x, y], i) => {
    if (!i) return "M" + x + "," + y;
    const [px, py] = points[i - 1];
    const mid = (px + x) / 2;
    return "C" + mid + "," + py + " " + mid + "," + y + " " + x + "," + y;
  }).join(" ");
  const summary = days.map(d => d.label + " " + money(d.value)).join(", ");
  return h("div", { class: "trend", title: summary },
    svg("svg", { viewBox: "0 0 148 64", role: "img", "aria-label": summary },
      svg("defs", {}, svg("linearGradient", { id: "fade", x1: 0, y1: 0, x2: 0, y2: 1 },
        svg("stop", { "stop-color": "currentColor", "stop-opacity": ".38" }),
        svg("stop", { offset: 1, "stop-color": "currentColor", "stop-opacity": 0 }))),
      svg("path", { d: line + " V64 H5 Z", fill: "url(#fade)" }),
      svg("path", { d: line, fill: "none", stroke: "currentColor", "stroke-width": 2.2, "stroke-linecap": "round" }),
      svg("circle", { cx: points[6][0], cy: points[6][1], r: 3.3, fill: "currentColor", stroke: "#164935", "stroke-width": 1 })),
    h("span", {}, "Last 7 days"));
}

function orderRow(o, today) {
  const [date, time] = when(o.pickup).split(" · ");
  const first = o.items[0];
  const status = { hold: "Review", ready: "Ready", cook: "To cook", done: "Picked up", cancelled: "Cancelled" };
  return h("button", { class: "order-line", onclick: () => showOrders("all", "#" + o.id) },
    dishThumb(first),
    h("span", { class: "line-info" },
      h("b", {}, o.name || "Guest", h("small", {}, "#" + o.id)),
      h("span", {}, first ? label(first, o).replace(" x ", " × ") + (o.items.length > 1 ? " +" + (o.items.length - 1) : "") : "Custom order")),
    h("span", { class: "line-time" }, time || date, time && !o.pickup.startsWith(today) ? h("small", {}, date) : null),
    h("span", { class: "line-status status-" + o.status }, status[o.status] || o.status),
    h("b", { class: "line-price" }, money(totalOf(o.items))), ico("chevron"));
}
function initials(name) {
  return h("span", { class: "initials", "aria-hidden": "true" },
    (name?.trim() || "Customer").split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase());
}

function recentChats(today, tz) {
  const customers = state.customers.filter(c => c.last).sort((a,b) => b.last.ts - a.last.ts).slice(0, 4);
  return h("section", { class: "card recent-chats" },
    blockHead("Recent chats", () => navigate("chats")),
    customers.length ? customers.map(c => {
      const options = localDateKey(c.last.ts, tz) === today ? { hour: "numeric", minute: "2-digit" } : { month: "short", day: "numeric" };
      const sender = c.last.who === "cust" ? "" : c.last.who === "owner" ? "You · " : "Vindhu · ";
      return h("button", { class: "recent-chat", onclick: () => openChat(c.waId) },
        initials(c.name), h("b", {}, c.name || "Customer"),
        h("time", {}, new Date(c.last.ts).toLocaleString("en-US", { timeZone: tz, ...options })),
        h("small", {}, sender + c.last.text));
    }) : h("p", { class: "quiet" }, "No recent messages."));
}

function blockHead(text, action, count) {
  return h("div", { class: "block-head" }, h("h2", {}, text, count ? h("span", { class: "lane-count" }, count) : null),
    h("button", { class: "view-all", "aria-label": "View all " + text.toLowerCase(), onclick: action }, "View all", ico("arrow")));
}

function renderDashboard() {
  const activeAlerts = state.alerts.filter(a => !a.done).length;
  const active = state.orders.filter(o => ["hold", "cook", "ready"].includes(o.status))
    .sort((a, b) => String(a.pickup || "9").localeCompare(String(b.pickup || "9")));
  const count = status => active.filter(o => o.status === status).length;
  const launchAt = Number(state.ownerLaunchAt) || 0;
  const tz = state.settings?.tz || "America/Toronto";
  const today = localDateKey(Date.now(), tz);
  // All-time sales include pre-launch history. Daily sales use the order date, never pickup.
  const totals = new Map();
  let totalSales = 0;
  for (const o of state.orders) {
    if (["hold", "cancelled"].includes(o.status)) continue;
    const amount = totalOf(o.items) ?? 0;
    totalSales += amount;
    if (Number(o.createdAt || 0) >= launchAt) {
      const day = localDateKey(o.createdAt, tz);
      totals.set(day, (totals.get(day) || 0) + amount);
    }
  }
  const todaySales = money(totals.get(today) || 0);
  const stat = (key, title, icon, value, hint) => h("button", { class: "owner-kpi kpi-" + key, onclick: () => showOrders(key) },
    h("span", { class: "stat-icon" }, ico(icon)), ico("up-right"),
    h("span", { class: "stat-name" }, title), h("strong", {}, value), h("small", {}, hint));
  const kpis = h("section", { class: "owner-kpis", "aria-label": "Kitchen overview" },
    h("div", { class: "kpi-sales" + (todaySales.length > 6 ? " large-sale" : "") },
      h("div", {}, h("span", {}, "Today’s sales"), h("strong", {}, todaySales)),
      h("div", { class: "kpi-total-sales" }, "Total sales ", h("strong", {}, money(totalSales))),
      salesTrend(totals, today)),
    stat("hold", "Needs attention", "bell", count("hold") + activeAlerts, "Orders & requests"),
    stat("cook", "To cook", "cook", count("cook"), "Confirmed orders"),
    stat("ready", "Ready", "bag", count("ready"), "Awaiting pickup"));

  const recent = active.length ? [] : state.orders.slice().sort((a,b) => b.createdAt - a.createdAt).slice(0, 4);
  return [
    h("section", { class: "owner-hero" },
      h("div", {}, h("time", { class: "owner-date", datetime: today },
        new Date().toLocaleDateString("en-CA", { timeZone: tz, weekday: "long", month: "long", day: "numeric" })),
        h("h2", {}, "Good ", h("em", {}, greeting(tz)))),
      storeButton()),
    kpis,
    h("div", { class: "dashboard-body" },
      h("section", { class: "card active-list" },
        blockHead(active.length ? "Active orders" : "Recent orders", () => showOrders(), active.length),
        !active.length ? h("p", { class: "quiet" }, "No active orders right now.") : null,
        active.length || recent.length ? h("div", { class: "line-labels", "aria-hidden": "true" },
          h("span", {}, "Order"), h("span", {}, "Pickup"), h("span", {}, "Status"), h("span", {}, "Total")) : null,
        (active.length ? active.slice(0,6) : recent).map(o => orderRow(o, today))),
      h("aside", { class: "dashboard-aside" },
        recentChats(today, tz),
        h("button", { class: "menu-link", onclick: () => navigate("menu") },
          h("span", {}, "Manage menu"), h("small", {}, "Prices & availability"), ico("arrow"))))
  ];
}

function orderFilterBar() {
  const q = h("input", { type: "search", value: orderQuery, placeholder: "Order #, customer, contact, dish...", "aria-label": "Search orders" });
  const status = h("select", { "aria-label": "Filter order status" },
    [["all","All statuses"],["hold","Needs approval"],["cook","To cook"],["ready","Ready"],["done","Picked up"],["cancelled","Cancelled"]].map(([v,l]) => h("option", { value: v, selected: orderStatusFilter === v }, l)));
  const apply = () => { orderQuery = q.value.trim(); orderStatusFilter = status.value; render(); };
  status.addEventListener("change", apply);
  return h("form", { class: "owner-filters", onsubmit: (e) => { e.preventDefault(); apply(); } },
    q, status,
    h("button", { class: "pri", type: "submit" }, "Apply"),
    (orderQuery || orderStatusFilter !== "all") ? h("button", { class: "ghost", type: "button", onclick: () => { orderQuery = ""; orderStatusFilter = "all"; render(); } }, "Clear") : null);
}
function orderMatches(o) {
  if (orderStatusFilter !== "all" && o.status !== orderStatusFilter) return false;
  const q = orderQuery.toLowerCase();
  if (!q) return true;
  if (/^#\d+$/.test(q)) return String(o.id) === q.slice(1);
  const text = [o.id, o.name, o.contact, o.notes, o.status].concat((o.items || []).map((i) => [i.name, i.id].join(" "))).join(" ").toLowerCase();
  return text.includes(q.replace(/^#/, "")) || String(o.id) === q.replace(/^#/, "");
}

/* ---------- orders ---------- */
function ticket(o) {
  const b = (to, txt, ghost) => h("button", { class: ghost ? "ghost" : "", onclick: () => {
    if (to === "cancelled") return cancelOrder(o);
    if (to === "ready") {
      if (!window.confirm(`Mark order #${o.id} ready? The customer will immediately be told to come pick it up.`)) return;
      return act(`/api/orders/${o.id}/status`, { status: to, confirm: true });
    }
    if (to === "done") {
      if (!window.confirm(`Mark order #${o.id} picked up? This closes the order and sends the thank-you message.`)) return;
      return act(`/api/orders/${o.id}/status`, { status: to, confirm: true });
    }
    return act(`/api/orders/${o.id}/status`, { status: to });
  } }, txt);
  const isCustom = o.items.some((i) => String(i.id || "").startsWith("custom:"));
  const isWeekendSpecial = o.items.some((i) => weekendSpecialLine(i, o));
  const cancelAlert = state.alerts.find((a) => !a.done && a.orderId === o.id && /^Cancellation requested/i.test(a.note || ""));
  const statusLabel = { hold: "Needs approval", cook: "To cook", ready: "Ready for pickup", done: "Picked up", cancelled: "Cancelled" }[o.status] || o.status;
  return h("article", { class: "ticket" + (isCustom ? " custom-ticket" : "") + (cancelAlert ? " cancellation-ticket" : ""), "data-status": o.status },
    h("div", { class: "ticket-band" }, h("span", { class: "ticket-status" }, statusLabel), h("span", { class: "ticket-no" }, "#" + o.id)),
    h("div", { class: "when" }, "Pickup: " + when(o.pickup)),
    o.createdAt ? h("div", { class: "ticket-ordered-at" }, "Ordered: " + orderPlacedAt(o.createdAt, state.settings && state.settings.tz)) : null,
    h("div", { class: "ticket-title" }, h("b", {}, o.name),
      isCustom ? h("span", { class: "flag custom-flag" }, "Custom") : null,
      isWeekendSpecial ? h("span", { class: "flag" }, "Weekend Special") : null,
      cancelAlert ? h("span", { class: "flag" }, "Cancellation requested") : null,
      !o.contactCleared && o.chatAvailable !== false && isWeb(o.waId) ? h("button", { class: "ghost ticket-chat", onclick: () => openChat(o.waId), "aria-label": "Open chat with " + o.name }, "Chat") : null),
    o.contactCleared ? h("div", { class: "contact" }, "Contact details removed")
      : o.contact ? h("div", { class: "contact" }, contactLink(o.contact)) : null,
    h("ul", {}, o.items.map((i) => {
      const special = weekendSpecialLine(i, o);
      return h("li", { class: special ? "ticket-special-line" : "" },
        h("span", { class: "ticket-dish" }, dishThumb(i), label(i, o)),
        special ? h("span", { class: "flag ticket-special-flag" }, "Weekend Special") : null);
    }), o.notes ? h("li", { class: "ticket-note" }, "Note: " + o.notes) : null),
    h("div", { class: "row ticket-total" }, h("b", {}, money(totalOf(o.items))), o.flags.map((f) => h("span", { class: "flag" }, f))),
    h("div", { class: "row ticket-actions" },
      o.status === "hold" ? [b("cook", "Accept"), b("cancelled", "Decline", true)] : null,
      o.status === "cook" ? [b("ready", "Mark ready"), b("cancelled", "Cancel", true)] : null,
      o.status === "ready" ? [b("done", "Picked up"), b("cook", "Back", true)] : null));
}

function requestRow(a) {
  const order = a.orderId ? state.orders.find(o => o.id === a.orderId) : null;
  const done = () => act("/api/alerts/" + a.id + "/done");
  return h("div", { class: "need" },
    h("span", {}, h("b", {}, a.cust + (a.contact ? " · " + a.contact : "")), h("small", {}, a.note)),
    h("span", { class: "need-actions" },
      isWeb(a.waId) ? h("button", { onclick: () => openChat(a.waId) }, "Open chat") : null,
      order && ["hold", "cook", "ready"].includes(order.status)
        ? h("button", { class: "bad", onclick: () => cancelOrder(order, done) }, "Cancel #" + order.id) : null,
      h("button", { onclick: done }, "Done")));
}

function renderOrders() {
  const q = orderQuery.toLowerCase();
  const orderPool = state.orders.filter(orderMatches);
  const attentionAllowed = orderStatusFilter === "all" || orderStatusFilter === "hold";
  const open = attentionAllowed ? state.alerts.filter(a => {
    if (a.done) return false;
    if (!q) return true;
    if (/^#\d+$/.test(q)) return String(a.orderId) === q.slice(1);
    return [a.id, a.orderId, a.cust, a.contact, a.note].join(" ").toLowerCase().includes(q);
  }) : [];
  const byPickup = (a, b) => String(a.pickup || "9").localeCompare(String(b.pickup || "9"));
  const held = orderPool.filter(o => o.status === "hold").sort(byPickup);
  const cooking = orderPool.filter(o => o.status === "cook").sort(byPickup);
  const ready = orderPool.filter(o => o.status === "ready").sort(byPickup);
  const done = orderPool.filter(o => o.status === "done").reverse();
  const cancelled = orderPool.filter(o => o.status === "cancelled").reverse();
  const attention = open.length + held.length;
  const lane = (title, list, cls) => h("section", { class: "owner-lane lane-" + cls },
    h("div", { class: "owner-section-head" },
      h("h2", {}, title), h("span", { class: "lane-count" }, String(list.length))),
    h("div", { class: "cols" }, list.map(ticket)));

  const out = [
    h("div", { class: "owner-page-title" },
      h("div", {}, h("h2", {}, "Orders")),
      h("div", { class: "owner-mini-counts" },
        attention ? h("span", { class: "hot" }, attention + (attention === 1 ? " needs attention" : " need attention")) : null,
        h("span", {}, cooking.length + " to cook"),
        h("span", {}, ready.length + " ready"))),
    orderFilterBar()
  ];
  if (open.length) out.push(h("section", { class: "owner-attention", "aria-label": "Customer requests" }, open.map(requestRow)));
  if (!orderPool.length) {
    if (!open.length) {
      const filtered = !!q || orderStatusFilter !== "all";
      out.push(h("div", { class: "empty owner-empty-large" },
        h("b", {}, filtered ? "No matching orders" : "No orders yet"),
        h("span", {}, filtered ? "Try another search or clear the filter." : "Orders will appear here as soon as customers submit them.")));
    }
    return out;
  }

  // Show full history in a focused search, including an order just marked picked up.
  if (orderStatusFilter !== "all" || /^#\d+$/.test(q)) {
    if (held.length) out.push(lane("Needs approval", held, "hold"));
    if (cooking.length) out.push(lane("To cook", cooking, "cook"));
    if (ready.length) out.push(lane("Ready for pickup", ready, "ready"));
    if (done.length) out.push(lane("Picked up", done, "done"));
    if (cancelled.length) out.push(lane("Cancelled orders", cancelled, "cancelled"));
    return out;
  }

  const lanes = [];
  if (held.length) lanes.push(lane("Needs approval", held, "hold"));
  if (cooking.length) lanes.push(lane("To cook", cooking, "cook"));
  if (ready.length) lanes.push(lane("Ready for pickup", ready, "ready"));
  if (lanes.length) out.push(h("div", { class: "order-lanes" }, lanes));
  else if (!q && !open.length) out.push(h("div", { class: "empty" }, "No active orders right now."));

  if (done.length || cancelled.length) {
    const recentDone = done.slice(0, 12), recentCancelled = cancelled.slice(0, 8);
    out.push(h("details", { class: "history", open: !!q || !!$("panel").querySelector(".history[open]") },
      h("summary", {}, "Order history · " + (recentDone.length + recentCancelled.length) + " recent"),
      done.length ? h("section", {}, h("h3", {}, "Picked up"), h("div", { class: "cols" }, recentDone.map(ticket))) : null,
      cancelled.length ? h("section", {}, h("h3", {}, "Cancelled"), h("div", { class: "cols" }, recentCancelled.map(ticket))) : null));
  }
  return out;
}

/* ---------- chats ---------- */
async function loadThread(quiet) {
  if (!chat.waId) return;
  const thread = chat;
  try {
    const j = await api("/api/customers/" + encodeURIComponent(thread.waId) + "/messages");
    if (thread !== chat) return;
    thread.messages = j.messages;
    thread.customer = j.customer;
  } catch (e) {
    if (thread !== chat) return;
    if (e.status === 404 || e.status === 410) chat = { waId: "", messages: [], customer: null };
    if (!quiet) showErr(e);
  }
}
async function openChat(waId) {
  chat = { waId, messages: [], customer: null };
  tab = "chats";
  await loadThread();
  render();
  const box = $("thread");
  if (box) box.scrollTop = box.scrollHeight;
}
async function sendReply(text) {
  text = text.trim();
  if (!text || !chat.waId) return;
  if (/^(?:ok(?:ay)?|yes|no|sure|thanks|thank you)\b/i.test(text) && text.split(/\s+/).length <= 4 && !window.confirm("This reply is very short and will appear to the customer exactly as written: “" + text + "”. Send it?")) return;
  try {
    await api("/api/customers/" + encodeURIComponent(chat.waId) + "/reply", { method: "POST", body: JSON.stringify({ text }) });
    showErr(null);
  } catch (e) {
    showErr(e);
    return;
  }
  await loadThread();
  render();
  const box = $("thread");
  if (box) box.scrollTop = box.scrollHeight;
}
function closeChat() {
  chat = { waId: "", messages: [], customer: null };
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function customerOrderBadge(waId) {
  const order = state.orders
    .filter((o) => o.waId === waId && o.status !== "cancelled")
    .sort((a, b) => b.id - a.id)[0];
  if (!order) return null;
  const labels = { hold: "Needs review", cook: "Confirmed", ready: "Ready", done: "Picked up" };
  return { id: order.id, status: order.status, label: labels[order.status] || order.status };
}

function chatFilterBar() {
  const q = h("input", { type: "search", value: chatQuery, placeholder: "Search customer, contact or message...", "aria-label": "Search customer chats" });
  return h("form", { class: "owner-filters chat-filters", onsubmit: (e) => { e.preventDefault(); chatQuery = q.value.trim(); render(); } },
    q,
    h("button", { class: "pri", type: "submit" }, "Search"),
    chatQuery ? h("button", { class: "ghost", type: "button", onclick: () => { chatQuery = ""; render(); } }, "Clear") : null);
}

function renderChats() {
  const q = chatQuery.toLowerCase();
  const filteredCustomers = state.customers.filter((c) => !q || [c.name, c.contact, c.last && c.last.text].join(" ").toLowerCase().includes(q));
  const title = h("div", { class: "owner-page-title chat-title" },
    h("div", {}, h("h2", {}, "Customer chats"), h("p", { class: "sub" }, "Read conversations and reply as Annapurna.")),
    h("span", { class: "lane-count" }, String(filteredCustomers.length)));

  const list = h("div", { class: "clist" },
    filteredCustomers.length ? filteredCustomers.map((c) => {
      const order = customerOrderBadge(c.waId);
      const last = c.last || null;
      return h("button", { class: "crow", "aria-current": String(c.waId === chat.waId), onclick: () => openChat(c.waId) },
        initials(c.name), h("span", { class: "crow-top" },
          h("b", {}, c.name || "Customer"),
          last ? h("time", {}, timeOf(last.ts)) : null),
        h("small", { class: "crow-contact" }, c.contact || (isWeb(c.waId) ? "Website customer" : "Test customer")),
        h("small", { class: "crow-preview" }, last ? last.text : "No messages yet"),
        order ? h("span", { class: "chat-order-tag status-" + order.status }, "#" + order.id + " · " + order.label) : null);
    }) : h("div", { class: "empty" }, "No chats yet."));

  let right;
  if (!chat.waId) {
    right = h("div", { class: "empty chat-empty" }, "Choose a customer to open the conversation.");
  } else {
    const currentOrder = customerOrderBadge(chat.waId);
    const customerName = chat.customer && chat.customer.name ? chat.customer.name : "Customer";
    const contact = chat.customer && chat.customer.contact ? chat.customer.contact : "";
    const initial = customerName.trim().charAt(0).toUpperCase() || "C";
    const ta = h("textarea", { placeholder: "Reply as Annapurna...", "aria-label": "Reply", maxlength: "1000", rows: "1" });
    const submit = h("button", { class: "pri chat-send", type: "submit", "aria-label": "Send reply" }, "Send");
    const form = h("form", { class: "reply chat-reply", onsubmit: (e) => {
      e.preventDefault();
      const t = ta.value;
      if (!t.trim()) return;
      ta.value = "";
      ta.style.height = "auto";
      sendReply(t);
    } }, ta, submit);
    ta.addEventListener("input", () => {
      ta.style.height = "auto";
      ta.style.height = Math.min(112, ta.scrollHeight) + "px";
    });
    ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });

    const head = h("header", { class: "chat-thread-head" },
      h("button", { class: "chat-back", type: "button", onclick: closeChat, "aria-label": "Back to customer chats" }, "←"),
      h("span", { class: "chat-avatar", "aria-hidden": "true" }, initial),
      h("span", { class: "chat-person" },
        h("b", {}, customerName),
        contact ? h("small", {}, contactLink(contact)) : h("small", {}, isWeb(chat.waId) ? "Website customer" : "Test customer")),
      currentOrder ? h("span", { class: "chat-order-tag status-" + currentOrder.status }, "#" + currentOrder.id + " · " + currentOrder.label) : null);

    const messages = h("div", { class: "msgs", id: "thread", role: "log", "aria-live": "polite" },
      chat.messages.length ? chat.messages.map((m) => {
        const who = m.who === "cust" ? "Customer" : m.who === "owner" ? "You" : "Vindhu";
        return h("div", { class: "b " + m.who },
          h("small", {}, who + " · " + timeOf(m.ts)),
          h("span", { class: "chat-message-text" }, m.text));
      }) : h("div", { class: "empty" }, "No chat messages are available. The customer may have deleted this chat or started a new session."));

    right = h("div", { class: "card thread" },
      head,
      messages,
      isWeb(chat.waId)
        ? h("div", { class: "chat-compose" }, h("small", {}, "Replies appear in the customer's chat."), form)
        : h("div", { class: "chat-compose test-only" }, h("small", {}, "Test customer — replies are not delivered anywhere.")));
  }
  return [title, chatFilterBar(), h("div", { class: "chatgrid" + (chat.waId ? " has-thread" : "") }, list, right)];
}

/* ---------- cook ---------- */
function renderCook() {
  if (!cook) {
    api("/api/cook").then((c) => { cook = c; render(); }).catch(showErr);
    return h("div", { class: "empty owner-loading" }, "Preparing kitchen list...");
  }
  const days = cook.days.map(d => h("section", { class: "card kitchen-day" },
    h("div", { class: "owner-section-head" }, h("div", {}, h("h2", {}, d.label),
      h("p", { class: "sub" }, d.dishes.length + " dish" + (d.dishes.length === 1 ? "" : "es") + " to prepare"))),
    h("div", { class: "table-wrap" }, h("table", {},
      h("tr", {}, h("th", {}, "Dish"), h("th", {}, "Qty"), h("th", {}, "For")),
      d.dishes.map(x => h("tr", {},
        h("td", {}, dishThumb(state.menu.find(m => m.name === x.name)), h("b", {}, x.name)),
        h("td", {}, x.qty + (x.plan ? (x.qty === 1 ? " person" : " people") : (x.qty === 1 ? " meal" : " meals"))),
        h("td", {}, x.who.join(", "))))))));
  const notes = state.orders.filter(o => o.status === "cook" && o.notes)
    .sort((a,b) => String(a.pickup || "9").localeCompare(String(b.pickup || "9")));
  const prepNotes = notes.length ? h("section", { class: "card prep-notes" },
    h("h2", {}, "Prep notes"),
    notes.map(o => h("button", { onclick: () => showOrders("all", "#" + o.id) },
      h("span", {}, h("b", {}, o.name + "  #" + o.id), h("small", {}, when(o.pickup))),
      h("span", {}, o.notes), ico("chevron")))) : null;
  const buy = h("aside", { class: "card buy-card" },
    h("h2", {}, "Buy list"), h("p", { class: "sub" }, "Ingredients for confirmed orders."),
    cook.buy.length ? h("div", {},
      h("div", { class: "table-wrap" }, h("table", {}, cook.buy.map(r =>
        h("tr", {}, h("td", {}, h("b", {}, r.name)), h("td", {}, r.text.split(": ").slice(1).join(": ")))))),
      h("div", { class: "buy-actions" }, h("button", { class: "pri", onclick: (e) =>
        copyText(cook.buy.map(r => r.text).join("\n"), e.currentTarget) }, "Copy buy list")))
      : h("p", { class: "sub" }, "Add ingredients per dish in Menu to build your buy list."),
    cook.missingRecipe.length ? h("div", { class: "owner-note" }, "Missing recipes for " + cook.missingRecipe.join(", ") + ".") : null);
  return [
    h("div", { class: "owner-page-title" },
      h("div", {}, h("h2", {}, "Kitchen"), h("p", { class: "sub" }, "Confirmed orders grouped by pickup day."))),
    days.length ? h("div", { class: "prep-grid" }, h("div", {}, days, prepNotes), buy)
      : h("div", { class: "empty owner-empty-large" }, h("b", {}, "Kitchen is clear"), h("span", {}, "Accepted orders will appear here."))
  ];
}

/* ---------- menu ---------- */
function patchMenu(id, body) {
  return api("/api/menu/" + id, { method: "PATCH", body: JSON.stringify(body) }).then(() => showErr(null)).catch(showErr).finally(() => { cook = null; refresh(); });
}
function priceCell(m, f) {
  if ((f === "bogo" && m.kind !== "combo") || (f === "single" && m.kind === "plan") || (f === "plan" && m.kind !== "plan")) return h("td", {}, "");
  const inp = h("input", { type: "number", min: "0", step: "0.01", value: m[f] == null ? "" : m[f], "aria-label": f + " price " + m.name });
  inp.addEventListener("change", () => patchMenu(m.id, { [f]: inp.value === "" ? null : Number(inp.value) }));
  return h("td", { "data-label": { single: "Single $", bogo: "Buy 1 Get 1 $", plan: "Plan $" }[f] }, inp);
}
function renderMenu() {
  return [
    h("div", { class: "owner-page-title" },
      h("div", {}, h("button", { class: "owner-back", onclick: () => { tab = "more"; render(); } }, "← More"), h("h2", {}, "Menu"), h("p", { class: "sub" }, "Prices, availability and ingredients used by the ordering assistant."))),
    h("p", { class: "owner-note" }, "The assistant quotes only what is here. Switch a weekend combo off when it is not running. Dishes with no price are sent to you to confirm."),
    h("div", { class: "card menu-table" }, h("table", {},
      h("tr", {}, ["Item", "Single $", "Buy 1 Get 1 $", "Plan $", "Running", ""].map((t) => h("th", {}, t))),
      state.menu.map((m) => h("tr", {},
        h("td", {}, dishThumb(m), h("b", {}, m.name),
          m.days && m.days.length ? h("div", { class: "sub" }, "Pickup only: " + m.days.map((d) => DAYS[d]).join(", ")) : null,
          h("details", {}, h("summary", {}, "Ingredients per portion"),
            (() => {
              const ta = h("textarea", { "aria-label": "Ingredients for " + m.name, placeholder: "Chicken | 250 | g\nOnion | 1 | pc" }, m.recipe || "");
              ta.addEventListener("change", () => patchMenu(m.id, { recipe: ta.value }));
              return ta;
            })())),
        priceCell(m, "single"), priceCell(m, "bogo"), priceCell(m, "plan"),
        h("td", { "data-label": "Running" }, m.kind === "combo" ? h("input", { type: "checkbox", checked: m.live, "aria-label": "Running: " + m.name, onchange: (e) => patchMenu(m.id, { live: e.target.checked }) }) : ""),
        h("td", {}, m.verify ? h("span", { class: "flag" }, "check price") : ""))))),
  ];
}

/* ---------- weekend offers ---------- */
function freshOfferDraft() {
  const src = state.settings && state.settings.weekendOffer;
  return JSON.parse(JSON.stringify(src || {
    active: false, title: "Weekend Special", label: "Only this weekend", startDate: "", endDate: "", items: []
  }));
}
function openWeekendOffers() {
  offerDraft = freshOfferDraft();
  tab = "offers";
  render();
}
function weekendPreviewArtClass(id) {
  if (id === "kobbari_annam_fry") return "art-kobbari";
  if (id === "bagara_chicken_fry") return "art-bagara";
  if (id === "chicken_kheema_pulao") return "art-kheema";
  return "art-generic";
}

function renderWeekendOffers() {
  if (!offerDraft) offerDraft = freshOfferDraft();
  const d = offerDraft;
  const combos = (state.menu || []).filter((m) => m.kind === "combo");
  const used = new Set((d.items || []).map((x) => x.menuId));

  const title = h("input", { type: "text", maxlength: "60", value: d.title || "Weekend Special", "aria-label": "Weekend offer title",
    onchange: (e) => { d.title = e.target.value; render(); } });
  const promo = h("input", { type: "text", maxlength: "60", value: d.label || "Only this weekend", "aria-label": "Weekend offer label",
    onchange: (e) => { d.label = e.target.value; render(); } });
  const startDate = h("input", { type: "date", value: d.startDate || "", "aria-label": "Weekend offer start date",
    onchange: (e) => { d.startDate = e.target.value; render(); } });
  const endDate = h("input", { type: "date", value: d.endDate || "", "aria-label": "Weekend offer end date",
    onchange: (e) => { d.endDate = e.target.value; render(); } });
  const active = h("input", { type: "checkbox", checked: !!d.active, "aria-label": "Show weekend offer on website",
    onchange: async (e) => {
      const before = d.active;
      d.active = e.target.checked;
      const ok = await save(false);
      if (!ok) {
        d.active = before;
        render();
      }
    } });

  const today = localDateKey(Date.now(), state.settings.tz);
  const inRange = !!d.startDate && !!d.endDate && today >= d.startDate && today <= d.endDate;
  const draftLive = !!d.active && inRange && (d.items || []).length > 0;
  const savedOffer = state.settings.weekendOffer || { active: false, title: "", label: "", startDate: "", endDate: "", items: [] };
  const savedInRange = !!savedOffer.startDate && !!savedOffer.endDate && today >= savedOffer.startDate && today <= savedOffer.endDate;
  const savedLive = !!savedOffer.active && savedInRange && (savedOffer.items || []).length > 0;
  const dirty = JSON.stringify(d) !== JSON.stringify(savedOffer);
  const saveMsg = h("span", { class: "ok" });

  async function save(showMessage = true) {
    try {
      const j = await api("/api/settings", { method: "PUT", body: JSON.stringify({ weekendOffer: d }) });
      state.settings = j.settings;
      offerDraft = freshOfferDraft();
      if (showMessage) saveMsg.textContent = "Saved.";
      showErr(null);
      render();
      return true;
    } catch (e) {
      saveMsg.textContent = "";
      showErr(e);
      return false;
    }
  }

  const discard = () => {
    offerDraft = freshOfferDraft();
    showErr(null);
    render();
  };

  const rows = (d.items || []).map((row, idx) => {
    const item = combos.find((m) => m.id === row.menuId);
    const price = h("input", { type: "number", min: "0.01", max: "500", step: "0.01", value: row.price,
      "aria-label": "Special price for " + (item ? item.name : row.menuId),
      onchange: (e) => { row.price = Number(e.target.value); render(); } });
    return h("div", { class: "offer-owner-row" },
      h("span", { class: "offer-owner-thumb " + weekendPreviewArtClass(row.menuId), "aria-hidden": "true" }),
      h("div", { class: "offer-owner-name" },
        h("b", {}, item ? item.name : row.menuId),
        item ? h("small", {}, "Regular single: " + money(item.single) + " · Weekend Special only: " + money(row.price)) : h("small", {}, "Menu item unavailable")),
      h("label", { class: "offer-price" }, h("span", {}, "Special price"), price),
      h("button", { class: "ghost danger", type: "button", onclick: () => { d.items.splice(idx, 1); render(); } }, "Remove"));
  });

  const available = combos.filter((m) => !used.has(m.id));
  const select = h("select", { "aria-label": "Combo to add" },
    h("option", { value: "" }, available.length ? "Choose a Weekend Combo" : "All Weekend Combos added"),
    available.map((m) => h("option", { value: m.id }, m.name)));
  const addPrice = h("input", { type: "number", min: "0.01", max: "500", step: "0.01", value: "12", "aria-label": "New special price" });
  const add = h("button", { class: "ghost offer-add-btn", type: "button", disabled: !available.length, onclick: () => {
    if (!select.value) return;
    const price = Number(addPrice.value);
    if (!(price > 0)) { showErr(new Error("Enter a valid special price.")); return; }
    d.items.push({ menuId: select.value, price });
    render();
  } }, "+ Add offer card");

  const previewItems = (d.items || []).map((row) => {
    const item = combos.find((m) => m.id === row.menuId);
    return h("div", { class: "offer-preview-card" },
      h("span", { class: "offer-preview-thumb " + weekendPreviewArtClass(row.menuId), "aria-hidden": "true" }),
      h("div", { class: "offer-preview-copy" },
        h("b", {}, item ? item.name : row.menuId),
        h("small", {}, "Weekend Special"),
        h("strong", {}, money(row.price))));
  });

  const preview = h("aside", { class: "offer-owner-preview card" },
    h("div", { class: "offer-preview-heading" },
      h("span", { class: "offer-preview-eye" }, "◉"),
      h("div", {}, h("h3", {}, "Offer preview"), h("p", { class: "sub" }, "Check the dishes and prices before publishing."))),
    h("div", { class: "offer-preview-shell" },
      h("img", { class: "offer-preview-logo", src: "/assets/annapurna-logo.webp", alt: "Annapurna Authentic Home Foods" }),
      h("div", { class: "offer-preview-title" },
        h("h3", {}, d.title || "Weekend Special"),
        h("span", {}, d.label || "Only this weekend")),
      h("div", { class: "offer-preview-list" }, ...(previewItems.length ? previewItems : [h("p", { class: "empty" }, "Add a combo to preview it here.")])),
      h("div", { class: "offer-preview-note" },
        h("b", {}, "Regular Weekend Combos?"),
        h("span", {}, "Use the Weekend Combos section at normal prices."))),
    h("div", { class: "offer-preview-status " + (savedLive && !dirty ? "live" : "") },
      dirty ? "Unsaved changes · Save Changes to publish" : savedLive ? "Live now" : savedOffer.active ? "Scheduled / outside dates" : "Preview only · offer is off"));

  const settingsCard = h("section", { class: "card offer-owner-settings" },
    h("div", { class: "offer-owner-card-title" },
      h("div", {}, h("h3", {}, "Offer Settings"), h("p", { class: "sub" }, "Set the title, dates and visibility for this separate Weekend Special.")),
      h("span", { class: "offer-live-pill " + (savedLive && !dirty ? "live" : "") },
        dirty ? "Unsaved changes" : savedLive ? "Live on website" : savedOffer.active ? "Scheduled" : "Off")),
    h("div", { class: "grid2" },
      h("label", {}, "Offer title", title),
      h("label", {}, "Promo label", promo),
      h("label", {}, "Start date", startDate),
      h("label", {}, "End date", endDate)),
    h("label", { class: "offer-toggle" }, active, h("span", {}, h("b", {}, "Active"), h("small", {}, "Show automatically only inside the date range"))));

  const itemsCard = h("section", { class: "card offer-owner-list" },
    h("div", { class: "offer-owner-card-title" },
      h("div", {}, h("h3", {}, "Offer Cards (" + (d.items || []).length + ")"),
        h("p", { class: "sub" }, "These special prices never replace the regular Weekend Combo prices.")),
      add),
    ...(rows.length ? rows : [h("p", { class: "empty" }, "No Weekend Special cards yet.")]),
    h("div", { class: "offer-add-row" }, select, addPrice, h("span", { class: "sub" }, "Choose a regular Weekend Combo and give it a separate special price.")));

  return [
    h("div", { class: "owner-page-title offer-owner-page-title" },
      h("div", {},
        h("button", { class: "owner-back", onclick: () => { offerDraft = null; tab = "more"; render(); } }, "← More"),
        h("h2", {}, "Weekend Special Manager"),
        h("p", { class: "sub" }, "Create limited-time specials for the website. Regular Weekend Combos remain available separately at normal prices.")),
      h("div", { class: "offer-owner-top-actions" },
        h("button", { class: "ghost", type: "button", onclick: () => window.open("/", "_blank", "noopener") }, "View on Website"),
        h("button", { class: "ghost", type: "button", onclick: discard }, "Discard Changes"),
        h("button", { class: "pri", type: "button", onclick: () => save(true) }, "Save Changes"))),
    h("div", { class: "owner-note offer-owner-note" },
      "Special prices apply only to these offers. Customers can still choose regular combos at their usual prices."),
    h("div", { class: "offer-manager-layout" },
      h("div", { class: "offer-manager-main" }, settingsCard, itemsCard,
        h("div", { class: "offer-save-row" }, saveMsg,
          h("small", { class: "sub" }, d.startDate && d.endDate ? "Valid " + d.startDate + " to " + d.endDate + " · kitchen local dates" : "Set dates before switching it on."))),
      preview)
  ];
}

/* ---------- rules ---------- */
function renderRules() {
  const s = state.settings;
  const notice = h("input", { type: "number", min: "0", step: "0.01", value: s.noticeHrs, id: "setNotice" });
  const addr = h("input", { type: "text", value: s.address, maxlength: "200", id: "setAddr" });
  const notes = h("textarea", { id: "setNotes", rows: "5", maxlength: "6000" }, s.notes || "");
  const weekly = h("textarea", { id: "setWeekly", rows: "8", maxlength: "3000" }, s.weeklyMenu || "");
  const days = h("div", { class: "days" }, DAYS.map((d, i) => h("label", {}, h("input", { type: "checkbox", value: String(i), checked: (s.days || []).includes(i) }), d)));
  const comboDays = h("div", { class: "days" }, DAYS.map((d, i) => h("label", {}, h("input", { type: "checkbox", value: String(i), checked: (s.comboDays || []).includes(i) }), d)));
  const insta = h("input", { type: "text", value: s.contactInstagram || "", maxlength: "40", id: "setInsta", placeholder: "annapurna_hometaste" });
  const phone = h("input", { type: "text", value: s.contactPhone || "", maxlength: "30", id: "setPhone", placeholder: "Leave empty to show no phone number" });
  const msg = h("span", { class: "ok" });
  const ipBox = h("p", { class: "sub" }, "Checking your address...");
  api("/api/whoami").then((j) => {
    ipBox.textContent = "The server sees you as " + j.ip + " (PROXY_HOPS=" + j.proxyHops + "). Compare with your real public IP. If it shows your host's address instead, or the same address for everyone, fix PROXY_HOPS or the rate limits will treat all customers as one person.";
  }).catch(() => { ipBox.textContent = ""; });
  const save = async () => {
    const picked = [...days.querySelectorAll("input:checked")].map((x) => Number(x.value));
    const pickedCombo = [...comboDays.querySelectorAll("input:checked")].map((x) => Number(x.value));
    try {
      await api("/api/settings", { method: "PUT", body: JSON.stringify({ noticeHrs: Number(notice.value), address: addr.value, days: picked, comboDays: pickedCombo, contactInstagram: insta.value, contactPhone: phone.value, notes: notes.value, weeklyMenu: weekly.value }) });
      msg.textContent = "Saved.";
      showErr(null);
    } catch (e) {
      msg.textContent = "";
      showErr(e);
    }
  };
  return [
    h("div", { class: "owner-page-title" },
      h("div", {}, h("button", { class: "owner-back", onclick: () => { tab = "more"; render(); } }, "← More"), h("h2", {}, "Business rules"), h("p", { class: "sub" }, "Pickup, contact and assistant settings."))),
    h("p", { class: "owner-note" }, "Time zone: " + s.tz + ". The assistant and the checks in code both use these."),
    h("div", { class: "card grid2" },
      h("label", {}, "Minimum notice (hours)", notice),
      h("label", {}, "Pickup address", addr),
      h("div", {}, h("div", { class: "sub" }, "Pickup days for weekly plans"), days),
      h("div", {}, h("div", { class: "sub" }, "Pickup days for weekend combos"), comboDays),
      h("label", {}, "Instagram handle shown to customers", insta),
      h("label", {}, "Phone number shown to customers (optional)", phone),
      h("label", {}, "Weekly plan shown to customers (one day per line, like Monday: ...)", weekly),
      h("label", {}, "Notes for the assistant (box sizes, rules, anything it should know. Customers do not see this.)", notes),
      h("div", {}, h("button", { class: "pri", onclick: save }, "Save"), " ", msg)),
    h("h2", {}, "Rate-limit check"),
    ipBox,
  ];
}

/* ---------- review links: one-time links the owner sends to past customers ---------- */
let freshLinkId = null; // the link just created stays on screen across refreshes until "Done"
const reviewUrl = (l) => location.origin + "/review/" + l.token;
const shortDate = (ts) => new Date(ts).toLocaleDateString("en-CA", { month: "short", day: "numeric" });
const whatsappText = (l) => "Thank you for ordering from Annapurna Home Foods! 🙏 We'd love to hear how you liked the food. "
  + "Could you leave a quick review here? " + reviewUrl(l);

async function copyText(text, btn) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = h("textarea", { style: "position:fixed;opacity:0" }, text);
    document.body.append(ta); ta.select();
    try { document.execCommand("copy"); } finally { ta.remove(); }
  }
  const was = btn.textContent;
  btn.textContent = "Copied ✓";
  setTimeout(() => { btn.textContent = was; }, 1600);
}

function renderReviewLinks() {
  const links = state.reviewLinks || [];
  const note = h("input", { type: "text", maxlength: 80, placeholder: "Who is it for? e.g. Lakshmi, or WhatsApp group", "aria-label": "Who this review link is for" });
  const uses = h("select", { "aria-label": "How many people can use this link" },
    h("option", { value: "1" }, "One person"),
    h("option", { value: "25", selected: true }, "A group · up to 25 reviews"),
    h("option", { value: "50" }, "A group · up to 50 reviews"));
  const create = h("button", { class: "pri", type: "submit" }, "Create review link");
  const form = h("form", { class: "invite-form", onsubmit: async (e) => {
    e.preventDefault();
    create.disabled = true;
    try {
      const j = await api("/api/review-links", { method: "POST", body: JSON.stringify({ note: note.value.trim(), maxUses: Number(uses.value) }) });
      freshLinkId = j.link.id;
      state.reviewLinks = [j.link, ...links];
      showErr(null);
      render();
      refresh();
    } catch (err) {
      showErr(err);
      create.disabled = false;
    }
  } }, note, uses, create);

  const fresh = links.find((l) => l.id === freshLinkId && l.state === "open");
  const ready = fresh ? h("div", { class: "invite-ready", role: "status" },
    h("b", {}, "Link ready" + (fresh.note ? " for " + fresh.note : "")),
    h("p", { class: "sub" }, fresh.maxUses > 1
      ? "Share it with as many customers as you like. Each person can leave one review, up to " + fresh.maxUses + " reviews, until " + shortDate(fresh.expiresAt) + "."
      : "Send it to the customer. It works once and expires on " + shortDate(fresh.expiresAt) + "."),
    h("input", { type: "text", readonly: true, value: reviewUrl(fresh), "aria-label": "Review link", onfocus: (e) => e.target.select() }),
    h("div", { class: "invite-actions" },
      h("button", { class: "pri", type: "button", onclick: (e) => copyText(reviewUrl(fresh), e.currentTarget) }, "Copy link"),
      h("a", { class: "invite-wa", href: "https://wa.me/?text=" + encodeURIComponent(whatsappText(fresh)), target: "_blank", rel: "noopener" }, "Send on WhatsApp"),
      h("button", { class: "ghost", type: "button", onclick: (e) => copyText(whatsappText(fresh), e.currentTarget) }, "Copy message"),
      h("button", { class: "ghost", type: "button", onclick: () => { freshLinkId = null; render(); } }, "Done"))) : null;

  const label = { open: "Open", used: "Full", expired: "Expired", cancelled: "Stopped" };
  const groupish = (l) => l.maxUses > 1;
  const counts = (l) => groupish(l) ? l.useCount + " of " + l.maxUses + " reviews" : l.useCount ? "Review received" : "No review yet";
  // A full link that hasn't expired can be opened up again: the link people already have keeps working.
  const canGrow = (l) => l.state === "used" || (l.state === "open" && !groupish(l));
  const rows = links.map((l) => h("li", { class: "invite-row" },
    h("span", { class: "invite-who" },
      h("b", {}, l.note || "No note"),
      h("small", {}, counts(l) + " · " + (l.state === "open" || l.state === "used"
        ? "expires " + shortDate(l.expiresAt) : "created " + shortDate(l.createdAt)))),
    h("span", { class: "invite-state is-" + l.state }, l.state === "used" && !groupish(l) ? "Review received" : label[l.state] || l.state),
    l.state === "open" || canGrow(l) ? h("span", { class: "invite-row-actions" },
      l.state === "open" ? h("button", { class: "ghost", type: "button", onclick: (e) => copyText(reviewUrl(l), e.currentTarget) }, "Copy") : null,
      canGrow(l) ? h("button", { class: "ghost", type: "button", onclick: () => {
        if (!confirm("Let more people use this link? Up to " + (l.useCount + 25) + " reviews in total, until " + shortDate(l.expiresAt) + ".")) return;
        act("/api/review-links/" + l.id + "/limit", { maxUses: l.useCount + 25 });
      } }, "Allow more reviews") : null,
      l.state === "open" ? h("button", { class: "ghost bad", type: "button", onclick: () => {
        if (!confirm("Stop this review link? Nobody else will be able to use it. Reviews already received stay.")) return;
        act("/api/review-links/" + l.id + "/cancel", {});
      } }, "Stop") : null) : null));

  return h("section", { class: "card invite-card" },
    h("h3", {}, "Ask a past customer for a review"),
    h("p", { class: "sub" }, "For customers who ordered on WhatsApp, Instagram or by phone. A link for one person works once; a group link can be shared with many people, and each can leave a review. Links last 30 days. Every review comes here for you to publish."),
    form, ready,
    links.length ? h("details", { class: "invite-list", open: links.some((l) => l.state === "open") },
      h("summary", {}, "Your review links (" + links.length + ")"),
      h("ul", {}, rows)) : null);
}

/* ---------- more / settings hub ---------- */
/* ---------- reviews: one card per review, clearly split into what the customer wrote and your reply ---------- */
const replyOpen = new Set(); // review ids whose reply editor is open, kept across the desk's refreshes
const STATUS_TEXT = { pending: "Waiting for you", published: "On the website", hidden: "Hidden" };

function reviewCard(r) {
  const who = r.displayName && r.displayName !== "Annapurna guest" ? r.displayName : "This customer";
  const source = r.source === "invite" ? "Review link" + (r.inviteNote ? " · " + r.inviteNote : "") : "Website order #" + r.orderId;
  const feedback = h("small", { class: "rv-feedback", role: "status", "aria-live": "polite" });

  let reply;
  if (replyOpen.has(r.id)) {
    const box = h("textarea", { rows: 3, maxlength: 600, id: "reply-" + r.id,
      placeholder: "e.g. Thank you so much, " + who + "! We're glad you enjoyed the food." }, r.ownerReply || "");
    const save = h("button", { class: "pri", type: "button", onclick: async () => {
      const text = box.value.trim();
      if (!text) { feedback.textContent = "Write your reply first."; box.focus(); return; }
      save.disabled = true;
      try {
        await api("/api/reviews/" + r.id + "/reply", { method: "POST", body: JSON.stringify({ text }) });
        r.ownerReply = text;
        replyOpen.delete(r.id);
        showErr(null);
        render();
      } catch (e) { showErr(e); save.disabled = false; }
    } }, "Save reply");
    reply = h("div", { class: "rv-reply-edit" },
      h("label", { for: "reply-" + r.id }, "Your reply to " + who),
      box,
      h("small", { class: "sub" }, "Shown on the website under " + who + "'s review, once the review is published. It is not sent to their phone."),
      h("div", { class: "rv-row" }, save,
        h("button", { class: "ghost", type: "button", onclick: () => { replyOpen.delete(r.id); render(); } }, "Cancel")));
  } else if (r.ownerReply) {
    reply = h("div", { class: "rv-reply" },
      h("small", { class: "rv-label" }, "Your reply · Annapurna Home Foods"),
      h("p", {}, r.ownerReply),
      h("div", { class: "rv-row" },
        h("button", { class: "ghost", type: "button", onclick: () => { replyOpen.add(r.id); render(); } }, "Edit reply"),
        h("button", { class: "ghost", type: "button", onclick: async () => {
          if (!confirm("Remove your reply from this review?")) return;
          try { await api("/api/reviews/" + r.id + "/reply", { method: "DELETE" }); r.ownerReply = ""; showErr(null); render(); }
          catch (e) { showErr(e); }
        } }, "Remove reply")));
  } else {
    reply = h("button", { class: "ghost rv-reply-start", type: "button", onclick: () => {
      replyOpen.add(r.id); render();
      const box = document.getElementById("reply-" + r.id); if (box) box.focus();
    } }, "↩ Reply to " + who);
  }

  const moderation = { pending: [["publish", "Publish to website", "pri"], ["hide", "Hide"], ["delete", "Delete", "bad"]],
    published: [["unpublish", "Take off website"], ["hide", "Hide"], ["delete", "Delete", "bad"]],
    hidden: [["publish", "Publish to website", "pri"], ["delete", "Delete", "bad"]] }[r.status] || [];

  return h("article", { class: "rv-card", "data-status": r.status },
    h("header", { class: "rv-head" },
      h("span", { class: "rv-avatar", "aria-hidden": "true" }, (who === "This customer" ? "?" : who[0]).toUpperCase()),
      h("span", { class: "rv-who" }, h("b", {}, r.displayName), h("small", {}, source + " · " + shortDate(r.createdAt))),
      h("span", { class: "rv-pill is-" + r.status }, STATUS_TEXT[r.status] || r.status)),
    h("div", { class: "rv-said" },
      h("small", { class: "rv-label" }, who === "This customer" ? "The customer wrote" : who + " wrote"),
      h("div", { class: "rv-stars", role: "img", "aria-label": r.rating + " out of 5 stars" },
        h("span", { class: "on" }, "★".repeat(r.rating)), h("span", {}, "★".repeat(5 - r.rating))),
      r.comment ? h("p", {}, r.comment) : h("p", { class: "sub" }, "Stars only, no comment.")),
    reply, feedback,
    h("footer", { class: "rv-actions" }, moderation.map(([action, text, cls]) =>
      h("button", { class: cls || "ghost", type: "button", onclick: () => {
        if (action === "delete" && !confirm("Permanently delete " + who + "'s review? This cannot be undone.")) return;
        act("/api/reviews/" + r.id + "/" + action, {});
      } }, text))));
}

function renderReviews() {
  const reviews = state.reviews || [];
  const waiting = reviews.filter((r) => r.status === "pending").length;
  const live = reviews.filter((r) => r.status === "published").length;
  return [h("div", { class: "owner-page-title" },
      h("div", {}, h("button", { class: "owner-back", onclick: () => { tab = "more"; render(); } }, "← More"),
        h("h2", {}, "Reviews"),
        h("p", { class: "sub" }, "What customers wrote about your food. Nothing appears on the website until you publish it.")),
      reviews.length ? h("div", { class: "owner-mini-counts" },
        h("span", { class: waiting ? "hot" : "" }, waiting + " waiting for you"),
        h("span", {}, live + " on the website")) : null),
    renderReviewLinks(),
    reviews.length ? h("h3", { class: "rv-list-title" }, "Customer reviews") : null,
    ...reviews.map(reviewCard),
    ...(!reviews.length ? [h("p", { class: "empty" }, "No reviews yet. Feedback appears here after customers review picked-up orders or use a review link you sent.")] : [])];
}

function renderMore() {
  const cards = [
    h("button", { class: "more-card", onclick: () => { tab = "reviews"; render(); } },
      h("span", { class: "more-icon" }, ico("reviews")),
      h("span", {}, h("b", {}, "Reviews"), h("small", {}, "Publish reviews and send review links"))),
    h("button", { class: "more-card", onclick: () => { tab = "menu"; render(); } },
      h("span", { class: "more-icon" }, ico("menu")),
      h("span", {}, h("b", {}, "Menu management"), h("small", {}, "Prices, availability and ingredients"))),
    h("button", { class: "more-card", onclick: openWeekendOffers },
      h("span", { class: "more-icon" }, ico("offers")),
      h("span", {}, h("b", {}, "Weekend Special"), h("small", {}, "Separate dated special prices and website banner"))),
    h("button", { class: "more-card", onclick: () => { tab = "rules"; render(); } },
      h("span", { class: "more-icon" }, ico("rules")),
      h("span", {}, h("b", {}, "Business rules"), h("small", {}, "Pickup days, notice, address and contact")))
  ];
  if (state.features && state.features.simulator) {
    cards.push(h("button", { class: "more-card", onclick: () => { tab = "sim"; render(); } },
      h("span", { class: "more-icon" }, ico("sim")),
      h("span", {}, h("b", {}, "Test chat"), h("small", {}, "Run simulator messages without a customer"))));
  }
  return [
    h("div", { class: "owner-page-title" }, h("div", {}, h("h2", {}, "More"), h("p", { class: "sub" }, "Menu, business rules and testing tools."))),
    h("div", { class: "more-grid" }, cards),
    h("div", { class: "mobile-links" },
      h("a", { href: "/", target: "_blank", rel: "noopener" }, "View store", ico("up-right")),
      h("button", { class: "ghost", onclick: signOut }, ico("signout"), "Sign out"))
  ];
}

/* ---------- test chat (only when SIMULATOR=on) ---------- */
async function simSend(text) {
  text = (text || "").trim();
  if (!text || !sim.from) return;
  sim.msgs.push({ cls: "agent", text });
  try {
    const r = await fetch("/sim/message", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ from: sim.from, name: sim.name || undefined, text }) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || "Request failed");
    for (const rep of j.replies) sim.msgs.push({ cls: "cust", text: rep });
    sim.msgs.push({ cls: "meta", text: "route: " + j.route + (j.issues.length ? " · fixed: " + j.issues.join(", ") : "") + (j.judged ? " · " + j.judged.source : "") });
    showErr(null);
  } catch (e) {
    showErr(e);
  }
  cook = null;
  refresh();
  render();
}
function renderSim() {
  const from = h("input", { value: sim.from, "aria-label": "Test customer id", onchange: (e) => { sim.from = e.target.value.trim(); sim.msgs = []; render(); } });
  const name = h("input", { value: sim.name, placeholder: "Name (optional)", "aria-label": "Test customer name", onchange: (e) => { sim.name = e.target.value.trim(); } });
  const ta = h("textarea", { "aria-label": "Message as the test customer", placeholder: "Message as the customer..." });
  const form = h("form", { class: "reply", onsubmit: (e) => { e.preventDefault(); const t = ta.value; ta.value = ""; simSend(t); } }, ta, h("button", { class: "pri", type: "submit" }, "Send"));
  ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
  return [
    h("div", { class: "owner-page-title" }, h("div", {}, h("button", { class: "owner-back", onclick: () => { tab = "more"; render(); } }, "← More"), h("h2", {}, "Test chat"), h("p", { class: "sub" }, "Simulator only — no customer receives these messages."))),
    h("div", { class: "card thread" },
    h("div", { style: "display:flex;gap:6px" }, from, name),
    h("div", { class: "msgs" }, sim.msgs.map((m) => h("div", { class: m.cls === "meta" ? "meta" : "b " + m.cls }, m.text))),
    h("div", { style: "display:flex;gap:6px;overflow-x:auto;padding:6px 0" }, CHIPS.map((c) => h("button", { type: "button", onclick: () => simSend(c) }, c))),
    form)];
}

/* ---------- shell ---------- */
function navigate(key) {
  if (key === "offers") return openWeekendOffers();
  if (key === "orders") return showOrders();
  tab = key;
  cook = null;
  if (key === "chats") chat = { waId: "", messages: [], customer: null };
  render();
}
function renderTabs() {
  const need = state.orders.filter(o => o.status === "hold").length + state.alerts.filter(a => !a.done).length;
  const waiting = (state.reviews || []).filter(r => r.status === "pending").length;
  const tabs = [["dashboard", "Dashboard"], ["orders", "Orders", need], ["cook", "Kitchen"], ["chats", "Chats"]];
  const manage = [["menu", "Menu"], ["offers", "Offers"], ["reviews", "Reviews", waiting], ["rules", "Settings"]];
  if (state.features?.simulator) manage.push(["sim", "Test chat"]);
  const link = ([key, title, badge]) => {
    const selected = key === tab || (key === "more" && manage.some(([k]) => k === tab));
    return h("button", { role: "tab", "aria-selected": String(selected), class: "nav-" + key, onclick: () => navigate(key) },
      ico(key), h("span", { class: "tab-label" }, title),
      badge ? h("span", { class: "badge", "aria-label": badge + " need review" }, badge) : null);
  };
  $("tabs").replaceChildren(...tabs.map(link), link(["more","More"]),
    h("span", { class: "nav-title" }, "Manage"), ...manage.map(link));
  $("mobileHours").replaceChildren(storeButton());

}
let renderedTab = "";
function render() {
  if (renderedTab !== tab) {
    window.scrollTo(0, 0);
    renderedTab = tab;
  }
  document.body.classList.toggle("chat-open-mobile", tab === "chats" && !!chat.waId);
  renderTabs();
  const body = tab === "dashboard" ? renderDashboard() : tab === "orders" ? renderOrders() : tab === "chats" ? renderChats() : tab === "cook" ? renderCook() : tab === "menu" ? renderMenu() : tab === "offers" ? renderWeekendOffers() : tab === "rules" ? renderRules() : tab === "reviews" ? renderReviews() : tab === "more" ? renderMore() : renderSim();
  $("panel").replaceChildren(...[body].flat());
  const box = $("thread");
  if (box) box.scrollTop = box.scrollHeight;
}

function signOut() {
  saveToken("");
  location.reload();
}
$("signOut").addEventListener("click", signOut);

const ownerBrandHome = $("ownerBrandHome");
if (ownerBrandHome) ownerBrandHome.addEventListener("click", () => {
  tab = "dashboard";
  cook = null;
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

refresh();
setInterval(refresh, 8000);
