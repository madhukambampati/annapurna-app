import { createServer as httpServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { readFileSync } from "node:fs";
import type { Agent } from "./agent.js";
import type { Config } from "./config.js";
import { customTermsKey } from "./custom.js";
import { cookSummary } from "./cook.js";
import { firstName, validNamePart } from "./retention.js";
import { RateLimiter } from "./limiter.js";
import { DAILY_ORDER_CUTOFF_HOUR, DAILY_ORDER_CUTOFF_LABEL, DAILY_ORDER_OPEN_HOUR, DAILY_ORDER_OPEN_LABEL, activeWeekendOffer, beforeDailyOpening, dayRange, outsideOrderingHours, itemDays, itemLabel, money, storeOpenOn, total } from "./menu.js";
import { friendlyName } from "./guards.js";
import type { ReviewInvite, Store } from "./store.js";
import { orderStatusSms, type SmsSender } from "./sms.js";
import { DAYN, dayLabel, formatWhen, nextDateForDow, pad, zonedParts } from "./time.js";
import type { MenuItem, Order, OrderStatus, Settings } from "./types.js";

const MAX_BODY = 100_000;
const MAX_DRAIN = 2_000_000;
const MAX_TEXT = 1000;
const HOUR = 3_600_000;
/** A review link the owner sends works once and for this long. */
export const REVIEW_INVITE_DAYS = 30;
/** Most reviews one link may ever take. */
const MAX_LINK_REVIEWS = 200;
/** 18 random bytes = 24 URL-safe characters. */
const INVITE_TOKEN = /^[A-Za-z0-9_-]{24}$/;

/** Shared checks for every review, from an order or from a review link. Throws a customer-facing message. */
function readReview(b: Record<string, unknown>): { rating: number; comment: string; name: string } {
  const rating = b.rating;
  const comment = typeof b.comment === "string" ? b.comment.trim() : "";
  const name = typeof b.displayName === "string" ? b.displayName.trim() : "";
  if (typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5)
    throw new HttpError(400, "Choose a rating from 1 to 5.");
  if (comment.length > 500) throw new HttpError(400, "Please keep your optional comment within 500 characters.");
  // Do not accept contact details into content that can become public.
  if (/@|https?:|www\.|(?:\+?\d[\s().-]*){7,}/i.test(comment))
    throw new HttpError(400, "Please remove phone numbers, email addresses and links from your review.");
  if (name && !/^[\p{L}\p{M}]{1,30}(?:['’-][\p{L}\p{M}]+)?$/u.test(name))
    throw new HttpError(400, "Use only your first name, or leave it blank for privacy.");
  return { rating, comment, name: name || "Annapurna guest" };
}

type InviteState = "open" | "used" | "expired" | "cancelled";
function inviteState(i: ReviewInvite, at: number): InviteState {
  return i.useCount >= i.maxUses ? "used" : i.revokedAt != null ? "cancelled" : i.expiresAt <= at ? "expired" : "open";
}
const DAY = 24 * HOUR;

function validDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value + "T00:00:00Z");
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

function businessStatus(s: Settings, epoch: number) {
  const p = zonedParts(epoch, s.tz);
  const today = `${p.y}-${pad(p.m)}-${pad(p.d)}`;
  const manualOpen = storeOpenOn(s, today);
  const cutoffReached = manualOpen && outsideOrderingHours(s, epoch);
  // "before_open": 00:00–7:59, today's ordering starts at 8 AM. "cutoff": 7 PM onwards, today is over.
  const hoursReason = beforeDailyOpening(s, epoch) ? "before_open" : "cutoff";
  const sinceMonday = (p.dow + 6) % 7;
  const monday = new Date(Date.UTC(p.y, p.m - 1, p.d - sinceMonday));
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday.getTime() + i * DAY);
    const date = `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
    const dayManualOpen = storeOpenOn(s, date);
    const isToday = date === today;
    return {
      date,
      day: DAYN[d.getUTCDay()],
      label: d.toLocaleDateString("en-CA", { timeZone: "UTC", month: "short", day: "numeric" }),
      open: dayManualOpen && !(isToday && cutoffReached),
      manualOpen: dayManualOpen,
      today: isToday,
      closedReason: !dayManualOpen ? "manual" : isToday && cutoffReached ? hoursReason : null,
    };
  });
  return {
    today,
    open: manualOpen && !cutoffReached,
    manualOpen,
    closedReason: !manualOpen ? "manual" : cutoffReached ? hoursReason : null,
    // Closing today (by hand or outside ordering hours) never blocks orders for a later open day.
    futureOrdersAllowed: !manualOpen || cutoffReached,
    // After the 7 PM regular cutoff, same-day requests may still be submitted for capacity review.
    afterHoursReviewAllowed: manualOpen && cutoffReached && hoursReason === "cutoff",
    openHour: DAILY_ORDER_OPEN_HOUR,
    openLabel: DAILY_ORDER_OPEN_LABEL,
    cutoffHour: DAILY_ORDER_CUTOFF_HOUR,
    cutoffLabel: DAILY_ORDER_CUTOFF_LABEL,
    /** e.g. "Tuesday, Nov 17", in the kitchen timezone. */
    todayLabel: new Date(Date.UTC(p.y, p.m - 1, p.d)).toLocaleDateString("en-US", { timeZone: "UTC", weekday: "long", month: "short", day: "numeric" }),
    week,
  };
}

const ALLOWED: Record<OrderStatus, OrderStatus[]> = {
  hold: ["cook", "cancelled"],
  cook: ["ready", "cancelled"],
  ready: ["done", "cook"],
  done: [],
  cancelled: [],
};

/** Only these files are ever served. Nothing is read from a path the client supplies. */
const ASSETS: Record<string, { file: string; type: string }> = {
  "/": { file: "index.html", type: "text/html; charset=utf-8" },
  "/robots.txt": { file: "robots.txt", type: "text/plain; charset=utf-8" },
  "/sitemap.xml": { file: "sitemap.xml", type: "application/xml; charset=utf-8" },
  "/desk": { file: "desk.html", type: "text/html; charset=utf-8" },
  "/app.js": { file: "app.js", type: "text/javascript; charset=utf-8" },
  "/desk.js": { file: "desk.js", type: "text/javascript; charset=utf-8" },
  "/review.js": { file: "review.js", type: "text/javascript; charset=utf-8" },
  "/type.css": { file: "type.css", type: "text/css; charset=utf-8" },
  "/kitchen.css": { file: "kitchen.css", type: "text/css; charset=utf-8" },
  "/chat.css": { file: "chat.css", type: "text/css; charset=utf-8" },
  "/sheets.css": { file: "sheets.css", type: "text/css; charset=utf-8" },
  "/fonts/dm-sans.woff2": { file: "fonts/dm-sans.woff2", type: "font/woff2" },
  "/fonts/dm-serif.woff2": { file: "fonts/dm-serif.woff2", type: "font/woff2" },
  "/fonts/dm-serif-italic.woff2": { file: "fonts/dm-serif-italic.woff2", type: "font/woff2" },
  "/fonts/dm-sans-LICENSE.txt": { file: "fonts/dm-sans-LICENSE.txt", type: "text/plain; charset=utf-8" },
  "/fonts/dm-serif-LICENSE.txt": { file: "fonts/dm-serif-LICENSE.txt", type: "text/plain; charset=utf-8" },
  "/assets/bagara.webp": { file: "assets/bagara.webp", type: "image/webp" },
  "/assets/gongura.webp": { file: "assets/gongura.webp", type: "image/webp" },
  "/assets/kobbari.webp": { file: "assets/kobbari.webp", type: "image/webp" },
  "/heritage-v6.css": { file: "heritage-v6.css", type: "text/css; charset=utf-8" },
  "/heritage-v8.css": { file: "heritage-v8.css", type: "text/css; charset=utf-8" },
  "/heritage-v9.css": { file: "heritage-v9.css", type: "text/css; charset=utf-8" },
  "/heritage-v11.css": { file: "heritage-v11.css", type: "text/css; charset=utf-8" },
  "/premium-v12.css": { file: "premium-v12.css", type: "text/css; charset=utf-8" },
  "/assets/home-reference-v11.svg": { file: "assets/home-reference-v11.svg", type: "image/webp" },
  "/assets/combos-reference-v11.svg": { file: "assets/combos-reference-v11.svg", type: "image/webp" },
  "/assets/weekly-reference-v11.svg": { file: "assets/weekly-reference-v11.svg", type: "image/webp" },
  "/assets/orders-reference-v11.svg": { file: "assets/orders-reference-v11.svg", type: "image/webp" },
  "/assets/vindhu_hero_with_food.png": { file: "assets/vindhu_hero_with_food.png", type: "image/png" },
  "/assets/combos_photo.png": { file: "assets/combos_photo.png", type: "image/png" },
  "/assets/weekly_plans_photo.png": { file: "assets/weekly_plans_photo.png", type: "image/png" },
  "/assets/food_platter.png": { file: "assets/food_platter.png", type: "image/png" },
  "/assets/weekend-special-foods.webp": { file: "assets/weekend-special-foods.webp", type: "image/webp" },
  "/assets/garland_left.png": { file: "assets/garland_left.png", type: "image/png" },
  "/assets/icon_orders.png": { file: "assets/icon_orders.png", type: "image/png" },
  "/assets/icon_weekly.png": { file: "assets/icon_weekly.png", type: "image/png" },
  "/assets/lamp_left.png": { file: "assets/lamp_left.png", type: "image/png" },
  "/assets/lamp_right.png": { file: "assets/lamp_right.png", type: "image/png" },
  "/assets/annapurna-logo.webp": { file: "assets/annapurna-logo.webp", type: "image/webp" },
  "/assets/annapurna-emblem.webp": { file: "assets/annapurna-emblem.webp", type: "image/webp" },
  "/assets/annapurna-art.webp": { file: "assets/annapurna-art.webp", type: "image/webp" },
  "/assets/heritage-hero-v5.svg": { file: "assets/heritage-hero-v5.svg", type: "image/svg+xml" },
  "/assets/combos-v5.svg": { file: "assets/combos-v5.svg", type: "image/svg+xml" },
  "/assets/weekly-plans-v5.svg": { file: "assets/weekly-plans-v5.svg", type: "image/svg+xml" },
  "/assets/orders-v5.svg": { file: "assets/orders-v5.svg", type: "image/svg+xml" },
  "/manifest.webmanifest": { file: "manifest.webmanifest", type: "application/manifest+json" },
  "/icon.svg": { file: "icon.svg", type: "image/svg+xml" },
  "/icon-192.png": { file: "icon-192.png", type: "image/png" },
  "/icon-512.png": { file: "icon-512.png", type: "image/png" },
  "/apple-touch-icon.png": { file: "apple-touch-icon.png", type: "image/png" },
};

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "connect-src 'self'",
  "manifest-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "form-action 'self'",
].join("; ");

class HttpError extends Error {
  constructor(readonly status: number, message: string, readonly retryAfter?: number) {
    super(message);
  }
}

function baseHeaders(req: IncomingMessage): Record<string, string> {
  const h: Record<string, string> = {
    "content-security-policy": CSP,
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "referrer-policy": "no-referrer",
    "cache-control": "no-store",
  };
  if (String(req.headers["x-forwarded-proto"] ?? "") === "https") h["strict-transport-security"] = "max-age=15552000";
  return h;
}

function send(req: IncomingMessage, res: ServerResponse, status: number, body: unknown, extra: Record<string, string> = {}): void {
  res.writeHead(status, { ...baseHeaders(req), "content-type": "application/json; charset=utf-8", ...extra });
  res.end(JSON.stringify(body));
}


function sendNotFoundPage(req: IncomingMessage, res: ServerResponse): void {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found · Annapurna Home Foods</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#efe8d8;color:#1b2a21;font:16px/1.5 system-ui,-apple-system,Segoe UI,sans-serif}.box{width:min(520px,calc(100% - 32px));box-sizing:border-box;padding:34px 28px;text-align:center;background:#fffdf8;border:1px solid #e6dcc6;border-radius:24px;box-shadow:0 18px 50px rgba(30,45,35,.10)}img{width:68px;height:68px;border-radius:18px}h1{margin:16px 0 8px;font:700 30px/1.1 Georgia,serif;color:#1d6b4d}p{margin:0 0 20px;color:#56645a}a{display:inline-block;padding:11px 18px;border-radius:12px;background:#1d6b4d;color:white;text-decoration:none;font-weight:700}</style></head><body><main class="box"><img src="/icon.svg" alt=""><h1>That page isn't here</h1><p>The link may be old or mistyped. Return to Annapurna Home Foods to continue.</p><a href="/">Back to home</a></main></body></html>`;
  res.writeHead(404, { ...baseHeaders(req), "content-type": "text/html; charset=utf-8" });
  res.end(html);
}

async function readJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  let size = 0;
  const chunks: Buffer[] = [];
  for await (const c of req) {
    size += (c as Buffer).length;
    if (size > MAX_DRAIN) {
      req.destroy();
      throw new HttpError(413, "Body too large");
    }
    // Past the limit keep reading (and discarding) so the client gets a clean 413 instead of a reset.
    if (size <= MAX_BODY) chunks.push(c as Buffer);
  }
  if (size > MAX_BODY) throw new HttpError(413, "Body too large");
  if (!chunks.length) return {};
  try {
    const v = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (!v || typeof v !== "object" || Array.isArray(v)) throw new Error();
    return v as Record<string, unknown>;
  } catch {
    throw new HttpError(400, "Body must be a JSON object");
  }
}

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

const sha = (s: string) => createHash("sha256").update(s).digest("hex");

function num(v: unknown): number | null | undefined {
  if (v === undefined) return undefined;
  if (v === null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

function cleanText(v: unknown, max: number): string {
  return typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max) : "";
}

/** Price explicitly typed by the owner, e.g. "$120", "120$" or "120 CAD". */
function ownerQuotedPrice(text: string): number | null {
  const m = /(?:\$\s*(\d{1,5}(?:\.\d{1,2})?)|(\d{1,5}(?:\.\d{1,2})?)\s*(?:\$|cad\b))/i.exec(text);
  if (!m) return null;
  const n = Number(m[1] ?? m[2]);
  return Number.isFinite(n) && n > 0 && n < 100_000 ? Math.round(n * 100) / 100 : null;
}

function bareOwnerPrice(text: string): boolean {
  return /^(?:\$\s*\d{1,5}(?:\.\d{1,2})?|\d{1,5}(?:\.\d{1,2})?\s*(?:\$|cad))$/i.test(text.trim());
}

/** Owner wording that explicitly approves a custom order, not merely quotes a price. */
function ownerApprovesCustom(text: string): boolean {
  return /\b(?:confirm(?:ed|ing)?|approv(?:e|ed|ing)|book(?:ed|ing)?)\b.*\border\b|\border\b.*\b(?:confirm(?:ed|ing)?|approv(?:e|ed|ing)|book(?:ed|ing)?)\b|\b(?:sure\s+)?we\s+can\s+(?:make|prepare|do)\b|\bwe(?:'|’)ll\s+(?:make|prepare)\b|\bwill\s+(?:make|prepare)\s+(?:the\s+)?order\b/i.test(text);
}

/** Very short acknowledgements are ambiguous and should never become customer-visible owner messages. */
function lowValueOwnerReply(text: string): boolean {
  return /^(?:ok(?:ay)?|yes|no|sure|thanks|thank you|no thank you|yes please|got it|fine|alright|order\s+confirm(?:ed|ing)|confirm(?:ed|ing)\s+ord\w*)[\s.!?]*$/i.test(text.trim());
}

/** A customer cancellation request is resolved when the owner clearly accepts or declines it. */
function ownerResolvedCancellation(text: string): number | 0 | null {
  if (!/\b(?:cancel|cancellation)\b/i.test(text)) return null;
  if (!/\b(?:cancelled|canceled|approv(?:e|ed)|accept(?:ed)?|declin(?:e|ed)|cannot|can(?:not|'t)|unable|not\s+able|not\s+possible|won't|will\s+not|remains?\s+active|keep(?:ing)?)\b/i.test(text)) return null;
  const m = /\border\s*#?\s*(\d+)\b/i.exec(text);
  return m ? Number(m[1]) : 0;
}

/** Customer display name: letters plus normal name punctuation only. */
export function validName(n: string): boolean {
  const value = n.trim();
  return value.length > 0 && value.length <= 60 && value.split(/\s+/).every(validNamePart);
}

function validEmailContact(value: string): boolean {
  const at = value.indexOf("@");
  if (at <= 0 || at !== value.lastIndexOf("@")) return false;
  const local = value.slice(0, at);
  const domain = value.slice(at + 1);
  if (local.length > 64 || domain.length > 253) return false;
  if (!/^[A-Za-z0-9!#$%&'*+/=?^_\x60{|}~.-]+$/.test(local)) return false;
  if (local.startsWith(".") || local.endsWith(".") || local.includes("..")) return false;
  const labels = domain.split(".");
  if (labels.length < 2) return false;
  if (!labels.every((label) => /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/.test(label))) return false;
  return /^[A-Za-z]{2,63}$/.test(labels.at(-1)!);
}

/** A syntactically valid email or a plausible Canadian/US (NANP) phone number. */
export function validContact(c: string): boolean {
  const value = c.trim();
  if (value.length < 5 || value.length > 80) return false;
  if (value.includes("@")) return validEmailContact(value);
  if (!/^[+()\-. \d]+$/.test(value)) return false;
  const plusCount = (value.match(/\+/g) ?? []).length;
  if (plusCount > 1 || (plusCount === 1 && !value.startsWith("+"))) return false;
  const rawDigits = value.replace(/\D/g, "");
  if (rawDigits === "12345678890") return false;
  let digits = rawDigits;
  if (digits.length === 11 && digits.startsWith("1")) digits = digits.slice(1);
  if (digits.length !== 10) return false;
  if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(digits)) return false;
  const area = digits.slice(0, 3);
  const exchange = digits.slice(3, 6);
  const line = Number(digits.slice(6));
  // N11 codes are reserved service codes, not ordinary area/exchange codes.
  if (area.slice(1) === "11" || exchange.slice(1) === "11") return false;
  // NANP reserves 555-0100 through 555-0199 for fictional/example numbers.
  if (exchange === "555" && line >= 100 && line <= 199) return false;
  // Reject only whole-number placeholders. Do not reject legitimate numbers merely because
  // they contain a short sequence such as 234-5678 in the middle.
  if (/^(\d)\1{9}$/.test(digits)) return false;
  if (["1234567890", "0123456789", "9876543210"].includes(digits)) return false;
  return true;
}
function contactKey(c: string): string {
  const v = c.trim();
  if (v.includes("@")) return "email:" + v.toLowerCase();
  let digits = v.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("1")) digits = digits.slice(1);
  return "phone:" + digits;
}

export interface ServerDeps {
  agent: Agent;
  store: Store;
  cfg: Config;
  /** Test hook: serve these files instead of reading public/. Keys are file names. */
  assets?: Record<string, string>;
  now?: () => number;
  limiter?: RateLimiter;
  /** Optional transactional customer SMS transport. */
  sms?: SmsSender;
}

export function createServer(d: ServerDeps): Server {
  const { agent, store, cfg } = d;
  const now = d.now ?? Date.now;
  const limiter = d.limiter ?? new RateLimiter(now);
  const w = cfg.web;
  const cache = new Map<string, Buffer | string>();

  const asset = (file: string): Buffer | string | undefined => {
    if (d.assets) return d.assets[file];
    if (cache.has(file)) return cache.get(file);
    try {
      const b = readFileSync(new URL(`../../public/${file}`, import.meta.url));
      cache.set(file, b);
      return b;
    } catch {
      return undefined;
    }
  };

  const appVersion = (): string => {
    const files = ["app.js", "index.html", "type.css", "kitchen.css", "chat.css", "sheets.css"];
    return sha(files.map((file) => String(asset(file) ?? "")).join("\0")).slice(0, 12);
  };

  const clientIp = (req: IncomingMessage): string => {
    if (w.proxyHops > 0) {
      const parts = String(req.headers["x-forwarded-for"] ?? "").split(",").map((s) => s.trim()).filter(Boolean);
      const at = parts.length - w.proxyHops;
      if (at >= 0 && parts[at]) return parts[at]!;
    }
    return req.socket.remoteAddress ?? "unknown";
  };

  const limit = (key: string, max: number, windowMs: number) => {
    const r = limiter.hit(key, max, windowMs);
    if (!r.ok) throw new HttpError(429, "Too many requests. Please slow down.", r.retryAfter);
  };

  const ownerAuth = (req: IncomingMessage) => {
    if (!cfg.ownerToken) return;
    const ip = clientIp(req);
    if (!limiter.peek(`authfail:${ip}`, 10)) throw new HttpError(429, "Too many failed attempts. Try again later.", 900);
    const given = String(req.headers.authorization ?? "").replace(/^Bearer\s+/i, "") || String(req.headers["x-owner-token"] ?? "");
    if (!safeEqual(given, cfg.ownerToken)) {
      limiter.hit(`authfail:${ip}`, 10, 15 * 60_000);
      throw new HttpError(401, "Owner token required");
    }
  };

  // Protect authenticated writes while reading a body or waiting for a model response.
  const pending = new Map<IncomingMessage, string>();
  let nextSweep = 0;
  function sweep() {
    const at = now();
    if (at < nextSweep) return;
    nextSweep = at + 60_000;
    try {
      const result = store.runRetention(at, new Set(pending.values()));
      if (result.contacts || result.archived || result.names) console.log("Order privacy cleanup", result);
    } catch {
      // A failed transaction has rolled back. Retry on the next minute without logging personal data.
      console.error("Order privacy cleanup failed. Will retry in one minute.");
    }
  }

  const webSession = (req: IncomingMessage): string => {
    const tok = String(req.headers.authorization ?? "").replace(/^Bearer\s+/i, "");
    if (!tok || tok.length > 200) throw new HttpError(401, "Please start a new chat.");
    const waId = store.findWebSession(sha(tok), now(), w.sessionDays * DAY);
    if (!waId) throw new HttpError(401, "Your chat expired. Please start a new one.");
    if (req.method !== "GET") pending.set(req, waId);
    return waId;
  };

  const orderNote = (o: Order, from: OrderStatus, to: OrderStatus, s: Settings, reason = ""): string | null => {
    if (to === "cancelled" && reason) return `Sorry, order #${o.id} has been cancelled.\n${reason}`;
    if (from === "hold" && to === "cook") return `Annapurna Home Foods confirmed your order #${o.id}. Pickup ${formatWhen(o.pickup)} at ${s.address}.`;
    if (to === "cancelled") return `Order #${o.id} has been cancelled by Annapurna Home Foods. We may write to you here about it.`;
    if (to === "ready") return `Your order #${o.id} is ready for pickup at ${s.address}.`;
    return null;
  };

  const thanksNote = (o: Order, s: Settings): string => {
    const first = friendlyName(o.name);
    const lines = [`Thank you for your order${first ? `, ${first}` : ""}! Enjoy your food.`];
    if (s.contactInstagram) lines.push("We'd love your feedback on Instagram. Please follow our page too:", `instagram.com/${s.contactInstagram}`);
    else lines.push("We'd love to hear how you liked it. Just reply here.");
    return lines.join("\n");
  };

  const server = httpServer(async (req, res) => {
    try {
      sweep();
      const url = new URL(req.url ?? "/", "http://x");
      const path = url.pathname;
      const m = req.method ?? "GET";
      const host = String(req.headers.host ?? "").split(":")[0]!.toLowerCase();

      // Canonicalize only browser entry pages. API calls keep working even if an old tab
      // was opened on www before the canonical redirect was introduced.
      if (host === "www.annapurnahomefoods.shop" && m === "GET" && (path === "/" || path === "/desk")) {
        const location = `https://annapurnahomefoods.shop${path}${url.search}`;
        res.writeHead(308, { ...baseHeaders(req), location, "cache-control": "public, max-age=3600" });
        return void res.end();
      }

      if (m === "GET" && path === "/health") return send(req, res, 200, { ok: true });

      /* ----- static files (fixed allowlist) ----- */
      const a = m === "GET" ? ASSETS[path] : undefined;
      if (a) {
        if (path === "/" && !w.enabled) throw new HttpError(404, "Not found");
        const body = asset(a.file);
        if (body === undefined) throw new HttpError(404, "Not found");
        res.writeHead(200, { ...baseHeaders(req), "content-type": a.type, "cache-control": path.endsWith(".png") || path.endsWith(".svg") || path.endsWith(".webp") || path.endsWith(".woff2") ? "public, max-age=86400" : "no-cache" });
        return void res.end(body);
      }

      /* ----- review page opened from an owner-sent link ----- */
      if (m === "GET" && /^\/review\/[^/]{1,64}$/.test(path)) {
        if (!w.enabled) throw new HttpError(404, "Not found");
        const body = asset("review.html");
        if (body === undefined) throw new HttpError(404, "Not found");
        res.writeHead(200, { ...baseHeaders(req), "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
        return void res.end(body);
      }

      /* ----- customer website ----- */
      if (path.startsWith("/web/")) {
        if (!w.enabled) throw new HttpError(404, "Not found");
        const ip = clientIp(req);

        if (m === "GET" && path === "/web/reviews") {
          limit(`reviews:${ip}`, 60, 60_000);
          // "order": a picked-up website order. "customer": someone the owner sent a review link to.
          const reviews = store.listReviews(true).map(r => ({ rating: r.rating, comment: r.comment,
            displayName: r.displayName, verified: r.source === "order", source: r.source === "order" ? "order" : "customer",
            ...(r.ownerReply ? { ownerReply: r.ownerReply } : {}) }));
          return send(req, res, 200, { reviews });
        }
        const reviewOrder = /^\/web\/orders\/(\d+)\/review$/.exec(path);
        if (m === "POST" && reviewOrder) {
          const waId = webSession(req);
          limit(`review:${waId}`, 15, HOUR);
          const id = Number(reviewOrder[1]);
          const order = store.getOrder(id);
          if (!order || order.waId !== waId) throw new HttpError(404, "No such order");
          if (order.status !== "done") throw new HttpError(409, "You can review this order after pickup.");
          const { rating, comment, name } = readReview(await readJson(req));
          if (!store.submitReview(waId, id, rating, comment, name, now()))
            throw new HttpError(409, "A review has already been submitted for this order.");
          return send(req, res, 201, { ok: true, status: "pending" });
        }
        const inviteMatch = /^\/web\/review-links\/([^/]+)$/.exec(path);
        if (inviteMatch) {
          const tok = inviteMatch[1]!;
          limit(`review-link:${ip}`, m === "POST" ? 10 : 60, m === "POST" ? HOUR : 60_000);
          const invite = INVITE_TOKEN.test(tok) ? store.getReviewInvite(tok) : undefined;
          // An unknown and a cancelled link look the same to the public.
          const state: InviteState | "missing" = !invite ? "missing" : inviteState(invite, now());
          if (m === "GET") return send(req, res, 200, { state: state === "cancelled" ? "missing" : state });
          if (m !== "POST") throw new HttpError(405, "Method not allowed");
          const review = readReview(await readJson(req));
          if (state === "used") throw new HttpError(409, "This review link has already been used. Ask Annapurna Home Foods for a new one.");
          if (state === "expired") throw new HttpError(410, "This review link has expired. Ask Annapurna Home Foods for a new one.");
          if (state !== "open") throw new HttpError(404, "This review link isn't valid. Ask Annapurna Home Foods for a new one.");
          if (!store.submitInviteReview(tok, review.rating, review.comment, review.name, now()))
            throw new HttpError(409, "This review link has already been used. Ask Annapurna Home Foods for a new one.");
          return send(req, res, 201, { ok: true, status: "pending" });
        }

        if (m === "GET" && path === "/web/version") {
          limit(`version:${ip}`, 120, 60_000);
          return send(req, res, 200, { version: appVersion() });
        }

        if (m === "GET" && path === "/web/menu") {
          limit(`menu:${ip}`, 60, 60_000);
          const s = store.getSettings();
          const at = now();
          const rawMenu = store.getMenu();
          const liveOffer = activeWeekendOffer(s, at);
          const items = rawMenu.map((x, i) => {
            const live = x.kind === "combo" ? x.live : true;
            const days = itemDays(x, s);
            // One availability status per dish. A single-day offer also shows its next date.
            let label = days.length === 1 ? dayRange(days) : `Pickup ${dayRange(days)}`;
            if (days.length === 1) label += ` · ${dayLabel(nextDateForDow(at, s.tz, days[0]!)).replace(/^\w+, /, "")}`;
            if (!live) label = "Not running right now";
            if (x.kind === "addon") label = "Add to any order";
            return {
              no: i + 1, id: x.id, name: x.name, kind: x.kind, single: x.single, bogo: x.bogo, plan: x.plan, unit: x.unit,
              desc: /price not set yet|please add/i.test(x.desc ?? "") ? "" : x.desc,
              live, availability: label,
            };
          });
          const weekendOffer = liveOffer ? {
            title: liveOffer.title,
            label: liveOffer.label,
            startDate: liveOffer.startDate,
            endDate: liveOffer.endDate,
            items: liveOffer.items.map((o) => {
              const it = rawMenu.find((x) => x.id === o.menuId);
              return it && (it.kind !== "combo" || it.live) ? { id: it.id, name: it.name, price: o.price } : null;
            }).filter(Boolean),
          } : null;
          return send(req, res, 200, {
            items, weekly: s.weeklyMenu.split("\n").map((l) => l.trim()).filter(Boolean), pickupDays: s.days.map((n) => DAYN[n]), noticeHrs: s.noticeHrs,
            contact: { instagram: s.contactInstagram, phone: s.contactPhone },
            storeStatus: businessStatus(s, at), weekendOffer: weekendOffer && weekendOffer.items.length ? weekendOffer : null,
          });
        }

        if (m === "POST" && path === "/web/resume") {
          const waId = webSession(req);
          const b = await readJson(req);
          const inputName = cleanText(b.name, 61).replace(/\s+/g, " ");
          const contact = cleanText(b.contact, 80);
          if (!validName(inputName)) throw new HttpError(400, "Please enter a valid first name.");
          const name = firstName(inputName);
          if (!validContact(contact)) throw new HttpError(400, contact.includes("@") ? "Please enter a valid email, for example name@example.com." : "Please enter a valid Canadian/US phone number, or use your email.");
          if (b.consent !== true) throw new HttpError(400, "Please tick the box to continue.");
          const customer = store.getCustomer(waId);
          if (!customer || contactKey(customer.contact) !== contactKey(contact)) {
            throw new HttpError(409, "That saved session belongs to a different contact.");
          }
          store.updateCustomer(waId, { name, contact });
          return send(req, res, 200, { ok: true, name });
        }

        if (m === "POST" && path === "/web/session") {
          // Invalid typos should not consume the hourly new-chat quota, while this broad cap still blocks request floods.
          limit(`sess-attempt:${ip}`, 60, 60_000);
          const b = await readJson(req);
          const inputName = cleanText(b.name, 61).replace(/\s+/g, " ");
          const contact = cleanText(b.contact, 80);
          if (!validName(inputName)) throw new HttpError(400, "Please enter a valid first name.");
          const name = firstName(inputName);
          if (!validContact(contact)) throw new HttpError(400, contact.includes("@") ? "Please enter a valid email, for example name@example.com." : "Please enter a valid Canadian/US phone number, or use your email.");
          if (b.consent !== true) throw new HttpError(400, "Please tick the box to continue.");
          limit(`sess:${ip}`, w.sessionsPerIpHour, HOUR);
          const waId = `web:${randomBytes(8).toString("hex")}`;
          const token = randomBytes(24).toString("base64url");
          store.upsertCustomer(waId, name, contact);
          store.createWebSession(sha(token), waId, now());
          return send(req, res, 200, { token, name });
        }

        if (m === "POST" && path === "/web/message") {
          const waId = webSession(req);
          limit(`ip:${ip}`, 120, 60_000);
          const b = await readJson(req);
          const text = typeof b.text === "string" ? b.text.trim() : "";
          const requestId = cleanText(b.requestId, 120);
          if (requestId && !/^[A-Za-z0-9:_-]+$/.test(requestId)) throw new HttpError(400, "Invalid request id.");
          if (!text) throw new HttpError(400, "Message is empty.");
          if (text.length > MAX_TEXT) throw new HttpError(400, `Message is too long (max ${MAX_TEXT} characters).`);
          limit(`min:${waId}`, w.msgPerMinute, 60_000);
          limit(`day:${waId}`, w.msgPerDay, DAY);
          const g = limiter.hit("global-day", w.globalPerDay, DAY);
          if (!g.ok) throw new HttpError(503, "Our ordering assistant is very busy right now. Please try again later.", g.retryAfter);
          const before = store.lastMessage(waId)?.id ?? 0;
          const c = store.getCustomer(waId)!;
          const out = await agent.handle({ from: waId, name: c.name, text, messageId: requestId ? `${waId}:${requestId}` : undefined });
          return send(req, res, 200, { messages: store.getMessagesAfter(waId, before), orderId: out.orderId ?? null, recoverableError: out.route.includes("+model_error") });
        }

        if (m === "GET" && path === "/web/history") {
          const waId = webSession(req);
          limit(`poll:${waId}`, 60, 60_000);
          const after = Math.max(0, Math.floor(Number(url.searchParams.get("after") ?? 0)) || 0);
          const c = store.getCustomer(waId);
          const h = store.openHandoff(waId);
          return send(req, res, 200, { messages: store.getMessagesAfter(waId, after), name: c?.name ?? "", handoff: h ? { at: h.createdAt } : null });
        }

        if (m === "POST" && path === "/web/handoff") {
          const waId = webSession(req);
          limit(`ip:${ip}`, 120, 60_000);
          limit(`handoff:${waId}`, 5, HOUR);
          const c = store.getCustomer(waId)!;
          const s = store.getSettings();
          const before = store.lastMessage(waId)?.id ?? 0;
          const { created, alert } = await agent.requestHuman(waId, c.name || "Customer", "Pressed the Talk to a person button");
          store.addMessage(waId, "agent", agent.handoffReply(created, alert, s), now());
          return send(req, res, 200, { messages: store.getMessagesAfter(waId, before), handoff: { at: alert.createdAt } });
        }

        let customerOrder = /^\/web\/orders\/(\d+)\/cancel-request$/.exec(path);
        if (m === "POST" && customerOrder) {
          const waId = webSession(req);
          const order = store.getOrder(Number(customerOrder[1]));
          if (!order || order.waId !== waId) throw new HttpError(404, "No such order");
          if (order.status === "done" || order.status === "cancelled") throw new HttpError(400, "This order is already closed.");
          const customer = store.getCustomer(waId)!;
          const before = store.lastMessage(waId)?.id ?? 0;
          const { created, alert } = await agent.requestOrderCancellation(waId, customer.name || "Customer", order.id);
          store.addMessage(
            waId,
            "agent",
            created
              ? `I've sent your cancellation request for order #${order.id} to Annapurna Home Foods. The order stays active until the team confirms the cancellation here.`
              : `Your cancellation request for order #${order.id} is already with Annapurna Home Foods. The order stays active until the team confirms it here.`,
            now(),
          );
          return send(req, res, 200, { messages: store.getMessagesAfter(waId, before), handoff: { at: alert.createdAt } });
        }

        if (m === "GET" && path === "/web/orders") {
          const waId = webSession(req);
          limit(`poll:${waId}`, 60, 60_000);
          const s = store.getSettings();
          const orders = store.ordersFor(waId).map((o) => ({
            id: o.id, status: o.status, reviewSubmitted: !!store.reviewForOrder(o.id), pickup: o.pickup, pickupText: formatWhen(o.pickup), items: o.items.map(itemLabel), total: total(o.items), notes: o.notes, address: s.address,
          }));
          return send(req, res, 200, { orders });
        }

        if (m === "DELETE" && path === "/web/me") {
          const waId = webSession(req);
          store.deleteCustomerChat(waId, now());
          return send(req, res, 200, { ok: true });
        }
        throw new HttpError(404, "Not found");
      }

      /* ----- developer simulator (no login, keep off on a public server) ----- */
      if (path.startsWith("/sim/")) {
        if (!cfg.simulator) throw new HttpError(404, "Simulator is off");
        if (m === "POST" && path === "/sim/message") {
          const b = await readJson(req);
          const from = typeof b.from === "string" ? b.from.trim().slice(0, 40) : "";
          const text = typeof b.text === "string" ? b.text : "";
          if (!from || !text.trim()) throw new HttpError(400, "from and text are required");
          const name = typeof b.name === "string" && b.name.trim() ? b.name.trim().slice(0, 60) : undefined;
          const o = await agent.handle({ from, name, text });
          return send(req, res, 200, { replies: o.replies, route: o.route, orderId: o.orderId ?? null, issues: o.issues, judged: o.judgment ?? null });
        }
        if (m === "GET" && path === "/sim/history") {
          const from = url.searchParams.get("from") ?? "";
          return send(req, res, 200, { messages: from ? store.getMessages(from, 100) : [] });
        }
        throw new HttpError(404, "Not found");
      }

      /* ----- owner console ----- */
      if (path.startsWith("/api/")) {
        ownerAuth(req);
        if (m === "GET" && path === "/api/reviews") return send(req, res, 200, { reviews: store.listReviews() });
        const ownerInvites = () => store.listReviewInvites().map((i) => ({ ...i, state: inviteState(i, now()) }));
        if (m === "GET" && path === "/api/review-links") return send(req, res, 200, { links: ownerInvites() });
        if (m === "POST" && path === "/api/review-links") {
          const b = await readJson(req);
          const note = cleanText(b.note, 80);
          const maxUses = b.maxUses === undefined ? 1 : b.maxUses;
          if (typeof maxUses !== "number" || !Number.isInteger(maxUses) || maxUses < 1 || maxUses > MAX_LINK_REVIEWS)
            throw new HttpError(400, `A link can take 1 to ${MAX_LINK_REVIEWS} reviews.`);
          const at = now();
          const invite = store.createReviewInvite(randomBytes(18).toString("base64url"), note, at, at + REVIEW_INVITE_DAYS * 24 * HOUR, maxUses);
          return send(req, res, 201, { link: { ...invite, state: inviteState(invite, at) } });
        }
        const cancelInvite = /^\/api\/review-links\/(\d+)\/cancel$/.exec(path);
        if (m === "POST" && cancelInvite) {
          if (!store.revokeReviewInvite(Number(cancelInvite[1]), now()))
            throw new HttpError(409, "This link has already stopped taking reviews.");
          return send(req, res, 200, { ok: true });
        }
        const limitInvite = /^\/api\/review-links\/(\d+)\/limit$/.exec(path);
        if (m === "POST" && limitInvite) {
          const b = await readJson(req);
          const n = b.maxUses;
          if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > MAX_LINK_REVIEWS)
            throw new HttpError(400, `A link can take 1 to ${MAX_LINK_REVIEWS} reviews.`);
          if (!store.setReviewInviteLimit(Number(limitInvite[1]), n))
            throw new HttpError(409, "That limit is lower than the reviews this link already has, or the link was cancelled.");
          const updated = store.getReviewInviteById(Number(limitInvite[1]))!;
          return send(req, res, 200, { link: { ...updated, state: inviteState(updated, now()) } });
        }
        const reviewReply = /^\/api\/reviews\/(\d+)\/reply$/.exec(path);
        if (reviewReply && m === "POST") {
          const b = await readJson(req);
          const raw = typeof b.text === "string" ? b.text.trim() : "";
          if (!raw) throw new HttpError(400, "Write a reply before saving.");
          if (raw.length > 600) throw new HttpError(400, "Please keep your reply within 600 characters.");
          if (/@|https?:|www\.|(?:\+?\d[\s().-]*){7,}/i.test(raw))
            throw new HttpError(400, "Please don't include phone numbers, email addresses or links in a public reply.");
          const reply = cleanText(raw, 600);
          if (!store.setReviewReply(Number(reviewReply[1]), reply, now()))
            throw new HttpError(404, "No such review");
          return send(req, res, 200, { ok: true, ownerReply: reply });
        }
        if (reviewReply && m === "DELETE") {
          if (!store.setReviewReply(Number(reviewReply[1]), "", null))
            throw new HttpError(404, "No such review");
          return send(req, res, 200, { ok: true });
        }
        const reviewAction = /^\/api\/reviews\/(\d+)\/(publish|hide|unpublish|delete)$/.exec(path);
        if (m === "POST" && reviewAction) {
          if (!store.moderateReview(Number(reviewAction[1]), reviewAction[2] as 'publish' | 'hide' | 'unpublish' | 'delete'))
            throw new HttpError(404, "No such review");
          return send(req, res, 200, { ok: true });
        }
        if (m === "GET" && path === "/api/state") {
          const ownerChatResetAfterMessageId = store.ownerChatResetAfterMessageId();
          const customers = store
            .listCustomers()
            .filter((c) => !store.ownerChatDeleted(c.waId))
            .map((c) => ({ waId: c.waId, name: c.name, contact: c.contact, last: store.lastMessage(c.waId) ?? null }))
            .filter((c) => c.last && c.last.id > ownerChatResetAfterMessageId)
            .sort((x, y) => y.last!.id - x.last!.id)
            .slice(0, 100);
          const contactOf = (waId: string) => store.getCustomer(waId)?.contact ?? "";
          const settings = store.getSettings();
          const ownerMenu = store.getMenu();
          const ownerOrders = store.listOrders().map((o) => {
            const offer = settings.weekendOffer;
            const pickupDay = o.pickup ? o.pickup.slice(0, 10) : "";
            const inOfferRange = !!offer?.startDate && !!offer?.endDate && pickupDay >= offer.startDate && pickupDay <= offer.endDate;
            const items = o.items.map((it) => {
              if (it.promotion === "weekend_special" || !inOfferRange || it.pack !== "single" || it.amt == null) return it;
              const promo = offer?.items.find((x) => x.menuId === it.id);
              if (!promo) return it;
              const regularItem = ownerMenu.find((x) => x.id === it.id);
              const expectedPromo = promo.price * it.qty;
              const expectedRegular = regularItem?.single == null ? null : regularItem.single * it.qty;
              // Recover metadata only when the saved line total proves it used a discounted
              // Weekend Special price. Equal-price specials cannot be inferred safely.
              if (Math.abs(it.amt - expectedPromo) < 0.001 &&
                  (expectedRegular == null || Math.abs(expectedPromo - expectedRegular) > 0.001)) {
                return { ...it, promotion: "weekend_special" as const };
              }
              return it;
            });
            return { ...o, items, contact: o.contactCleared ? "" : contactOf(o.waId),
              chatAvailable: !o.contactCleared && o.waId.startsWith("web:") && !store.ownerChatDeleted(o.waId) };
          });
          return send(req, res, 200, {
            reviews: store.listReviews(),
            reviewLinks: store.listReviewInvites().map((i) => ({ ...i, state: inviteState(i, now()) })),
            orders: ownerOrders,
            alerts: store.listAlerts().map((a) => ({ ...a, contact: contactOf(a.waId) })),
            menu: ownerMenu, settings, storeStatus: businessStatus(settings, now()), ownerLaunchAt: store.ownerFreshLaunchAt(),
            customers, features: { simulator: cfg.simulator, web: w.enabled },
          });
        }
        if (m === "GET" && path === "/api/whoami") {
          // Lets you check that rate limits see each visitor's real IP behind your host's proxy.
          return send(req, res, 200, {
            ip: clientIp(req),
            proxyHops: w.proxyHops,
            forwardedFor: String(req.headers["x-forwarded-for"] ?? ""),
            flyClientIp: String(req.headers["fly-client-ip"] ?? ""),
            socket: req.socket.remoteAddress ?? "",
          });
        }
        if (m === "GET" && path === "/api/cook") {
          return send(req, res, 200, cookSummary(store.listOrders(), store.getMenu(), url.searchParams.get("date") ?? undefined));
        }
        if (m === "POST" && path === "/api/store-status") {
          const b = await readJson(req);
          const date = cleanText(b.date, 10);
          if (!validDateKey(date)) throw new HttpError(400, "date must be YYYY-MM-DD");
          if (typeof b.open !== "boolean") throw new HttpError(400, "open must be true or false");
          const s = { ...store.getSettings() };
          s.dayOpen = { ...(s.dayOpen ?? {}), [date]: b.open };
          store.putSettings(s);
          return send(req, res, 200, { storeStatus: businessStatus(s, now()) });
        }
        let mt = /^\/api\/customers\/([^/]{1,80})\/(messages|reply)$/.exec(path);
        if (mt) {
          let waId = "";
          try {
            waId = decodeURIComponent(mt[1]!);
          } catch {
            throw new HttpError(400, "Bad customer id");
          }
          const c = store.getCustomer(waId);
          if (!c) throw new HttpError(404, "No such customer");
          if (m === "GET" && mt[2] === "messages") {
            const cutoff = store.ownerChatResetAfterMessageId();
            const messages = store.ownerChatDeleted(waId) ? [] : store.getMessages(waId, 200).filter((x) => x.id > cutoff);
            return send(req, res, 200, { customer: { waId, name: c.name, contact: c.contact }, messages });
          }
          if (m === "POST" && mt[2] === "reply") {
            pending.set(req, waId);
            if (store.ownerChatDeleted(waId)) throw new HttpError(410, "This customer deleted the chat. The placed orders are still available in Order history.");
            const text = cleanText((await readJson(req)).text, MAX_TEXT);
            if (!text) throw new HttpError(400, "Reply is empty");
            const draft = store.getDraft(waId);
            const quoted = ownerQuotedPrice(text);
            const approved = ownerApprovesCustom(text);
            if (lowValueOwnerReply(text) && quoted == null) {
              throw new HttpError(400, "Please send a more complete reply so the customer has enough context.");
            }
            // A stale owner screen must not leak a bare price from an abandoned custom request into
            // the customer's chat. Bare quotes are meaningful only while a custom draft is active.
            if (quoted != null && bareOwnerPrice(text) && !draft?.custom) {
              throw new HttpError(409, "There is no active custom/bulk request for this customer. Refresh the chat before quoting a price.");
            }
            // Bare numeric quotes are valid owner input, but do not leak a fragment such as "120$"
            // into the customer's chat. Store a complete, customer-readable quote instead.
            const customerText = draft?.custom && quoted != null && bareOwnerPrice(text)
              ? `Annapurna Home Foods quoted ${money(quoted)} for this custom order.`
              : text;
            const id = store.addMessage(waId, "owner", customerText, now());

            // Custom/catering orders keep the owner's quoted total in the draft.
            // A quoted price finalizes the owner's terms; the customer's later confirmation creates the real order.
            if (draft?.custom) {
              if (quoted != null || approved) {
                const next = {
                  ...draft,
                  custom: {
                    ...draft.custom,
                    ...(quoted != null ? { price: quoted, approved: true } : {}),
                    ...(approved ? { approved: true } : {}),
                  },
                };
                // Bind the authenticated owner's price to these exact custom terms. A later item/qty
                // change makes this key mismatch and the customer must receive a fresh owner quote.
                if (quoted != null) next.custom.quote_key = customTermsKey(next);
                store.putDraft(waId, next);
              }
            }

            store.closeHandoffs(waId);
            const resolvedCancellation = ownerResolvedCancellation(customerText);
            if (resolvedCancellation !== null) {
              const pending = store.listAlerts(true).filter((a) =>
                a.waId === waId && a.orderId != null && a.note.startsWith("Cancellation requested")
              );
              const targets = resolvedCancellation > 0
                ? pending.filter((a) => a.orderId === resolvedCancellation)
                : pending.length === 1 ? pending : [];
              for (const a of targets) store.markAlertDone(a.id);
            }
            return send(req, res, 200, { message: { id, who: "owner", text: customerText, ts: now() } });
          }
        }
        mt = /^\/api\/orders\/(\d+)\/status$/.exec(path);
        if (m === "POST" && mt) {
          const o = store.getOrder(Number(mt[1]));
          if (!o) throw new HttpError(404, "No such order");
          const body = await readJson(req);
          const to = body.status as OrderStatus;
          // The owner can say why an order is cancelled. It goes to the customer with the cancel message.
          const reason = to === "cancelled" ? cleanText(body.reason, 300) : "";
          if ((to === "ready" || to === "done") && body.confirm !== true) {
            throw new HttpError(400, to === "ready" ? "Explicit confirmation is required before telling the customer an order is ready." : "Explicit confirmation is required before marking an order picked up.");
          }
          if (!ALLOWED[o.status]?.includes(to)) throw new HttpError(400, `Cannot move an order from ${o.status} to ${String(to)}`);
          const updated = store.setOrderStatus(o.id, to, o.status === "hold" && to === "cook", now());
          if (to === "cancelled" || to === "done") store.closeOrderAlerts(o.id);
          const s = store.getSettings();
          const note = orderNote(o, o.status, to, s, reason);
          // A deleted chat stays deleted. Order lifecycle continues in Order history, but lifecycle
          // notes must not reconstruct a different, partial chat thread for the owner.
          if (!store.ownerChatDeleted(o.waId)) {
            if (note) store.addMessage(o.waId, "agent", note, now());
            // After pickup the assistant thanks the customer and asks for feedback, once per order.
            if (to === "done" && o.status !== "done") store.addMessage(o.waId, "agent", thanksNote(o, s), now());
          }
          // External SMS is intentionally limited to the two status changes customers should not miss.
          // A delivery failure never rolls back the kitchen status; the normal website chat remains the source of truth.
          if ((to === "ready" || to === "cancelled") && d.sms) {
            const customer = store.getCustomer(o.waId);
            const notification = orderStatusSms(o.id, to, customer?.contact ?? "", s.address, reason);
            if (notification) {
              try {
                await d.sms.send(notification.to, notification.body);
              } catch {
                console.error(`Customer SMS failed for order #${o.id} (${to})`);
              }
            }
          }
          return send(req, res, 200, { order: updated });
        }
        mt = /^\/api\/alerts\/(\d+)\/done$/.exec(path);
        if (m === "POST" && mt) {
          store.markAlertDone(Number(mt[1]));
          return send(req, res, 200, { ok: true });
        }
        mt = /^\/api\/menu\/([\w-]+)$/.exec(path);
        if (m === "PATCH" && mt) {
          const b = await readJson(req);
          const menu = store.getMenu();
          const it = menu.find((x) => x.id === mt![1]);
          if (!it) throw new HttpError(404, "No such menu item");
          for (const f of ["single", "bogo", "plan"] as const) {
            if (f in b) {
              const v = num(b[f]);
              if (v === undefined) throw new HttpError(400, `${f} must be a number or null`);
              it[f] = v;
              it.verify = false;
            }
          }
          if (typeof b.live === "boolean") it.live = b.live;
          if (typeof b.verify === "boolean") it.verify = b.verify;
          if (typeof b.desc === "string") it.desc = b.desc.slice(0, 500);
          if (typeof b.recipe === "string") it.recipe = b.recipe.slice(0, 2000);
          if (Array.isArray(b.days)) {
            const d = [...new Set(b.days.map(Number).filter((x) => Number.isInteger(x) && x >= 0 && x <= 6))].sort();
            if (d.length) it.days = d;
            else delete it.days;
          }
          if (Array.isArray(b.aliases)) it.aliases = b.aliases.filter((x): x is string => typeof x === "string").slice(0, 12);
          store.putMenu(menu as MenuItem[]);
          return send(req, res, 200, { item: it });
        }
        if (m === "PUT" && path === "/api/settings") {
          const b = await readJson(req);
          const s: Settings = { ...store.getSettings() };
          const n = num(b.noticeHrs);
          if (n !== undefined && n !== null) s.noticeHrs = n;
          if (typeof b.address === "string" && b.address.trim()) s.address = b.address.trim().slice(0, 200);
          if (Array.isArray(b.days)) s.days = [...new Set(b.days.map(Number).filter((x) => Number.isInteger(x) && x >= 0 && x <= 6))].sort();
          if (typeof b.notes === "string") s.notes = b.notes.slice(0, 6000);
          if (typeof b.weeklyMenu === "string") s.weeklyMenu = b.weeklyMenu.slice(0, 3000);
          if (Array.isArray(b.comboDays)) s.comboDays = [...new Set(b.comboDays.map(Number).filter((x) => Number.isInteger(x) && x >= 0 && x <= 6))].sort();
          if (typeof b.contactInstagram === "string") s.contactInstagram = b.contactInstagram.trim().replace(/^@/, "").replace(/[^\w.]/g, "").slice(0, 40);
          if (typeof b.contactPhone === "string") s.contactPhone = b.contactPhone.replace(/[^\d+()\-\s.]/g, "").trim().slice(0, 30);
          if (b.weekendOffer && typeof b.weekendOffer === "object" && !Array.isArray(b.weekendOffer)) {
            const w = b.weekendOffer as Record<string, unknown>;
            const active = w.active === true;
            const title = cleanText(w.title, 60) || "Weekend Special";
            const label = cleanText(w.label, 60) || "Only this weekend";
            const startDate = typeof w.startDate === "string" ? w.startDate.trim() : "";
            const endDate = typeof w.endDate === "string" ? w.endDate.trim() : "";
            if (startDate && !validDateKey(startDate)) throw new HttpError(400, "Weekend offer start date must be YYYY-MM-DD.");
            if (endDate && !validDateKey(endDate)) throw new HttpError(400, "Weekend offer end date must be YYYY-MM-DD.");
            if (startDate && endDate && startDate > endDate) throw new HttpError(400, "Weekend offer end date must be on or after the start date.");
            if (active && (!startDate || !endDate)) throw new HttpError(400, "Set start and end dates before turning the weekend offer on.");
            if (!Array.isArray(w.items)) throw new HttpError(400, "Weekend offer items are required.");
            const menu = store.getMenu();
            const seen = new Set<string>();
            const offerItems = [];
            for (const raw of w.items.slice(0, 8)) {
              if (!raw || typeof raw !== "object" || Array.isArray(raw)) continue;
              const row = raw as Record<string, unknown>;
              const menuId = typeof row.menuId === "string" ? row.menuId.trim() : "";
              const item = menu.find((x) => x.id === menuId);
              const price = Number(row.price);
              if (!item || item.kind !== "combo") throw new HttpError(400, "Weekend Special can use only existing combo items.");
              if (!Number.isFinite(price) || price <= 0 || price > 500) throw new HttpError(400, "Weekend offer prices must be between $0.01 and $500.");
              if (seen.has(menuId)) continue;
              seen.add(menuId);
              offerItems.push({ menuId, price: Math.round(price * 100) / 100 });
            }
            if (active && !offerItems.length) throw new HttpError(400, "Add at least one combo before turning the weekend offer on.");
            s.weekendOffer = { active, title, label, startDate, endDate, items: offerItems };
          }
          store.putSettings(s);
          return send(req, res, 200, { settings: s });
        }
        throw new HttpError(404, "Not found");
      }
      throw new HttpError(404, "Not found");
    } catch (e) {
      if (e instanceof HttpError) {
        const errorPath = new URL(req.url ?? "/", "http://x").pathname;
        const browserRoute = !errorPath.startsWith("/api/") && !errorPath.startsWith("/web/") && !errorPath.startsWith("/sim/");
        if (e.status === 404 && (req.method ?? "GET") === "GET" && browserRoute) return sendNotFoundPage(req, res);
        return send(req, res, e.status, { error: e.message }, e.retryAfter ? { "retry-after": String(e.retryAfter) } : {});
      }
      console.error(e);
      send(req, res, 500, { error: "Internal error" });
    } finally {
      pending.delete(req);
    }
  });
  server.on("listening", () => {
    sweep();
    const timer = setInterval(sweep, 60_000);
    timer.unref();
    server.once("close", () => clearInterval(timer));
  });
  return server;
}
