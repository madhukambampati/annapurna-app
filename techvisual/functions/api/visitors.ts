// The only Pages Function. No access to IP headers, cookies, paths visited,
// accounts or progress. The client generates a high-entropy, site-local ID.
interface Statement {
  bind(...values: (string | number)[]): Statement;
}
interface Database {
  prepare(sql: string): Statement;
  batch(statements: Statement[]): Promise<{ results: Record<string, number>[] }[]>;
}
interface Context {
  request: Request;
  env: { VISITOR_DB?: Database };
}

const ENDPOINT = 'https://techvisual.pages.dev/api/visitors';
const MONTH = 30 * 86_400_000;
const LIVE = 5 * 60_000;
const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const headers = {
  'Cache-Control': 'private, no-store',
  'X-Content-Type-Options': 'nosniff',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Referrer-Policy': 'no-referrer',
};
const empty = (status: number) => new Response(null, { status, headers });

async function digest(id: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(id));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
}

export async function onRequest({ request, env }: Context): Promise<Response> {
  const { method, url, headers: h } = request;
  if (url !== ENDPOINT) return empty(404);
  if (method !== 'GET' && method !== 'POST') return empty(405);
  const origin = h.get('Origin');
  if ((method === 'POST' || origin !== null) && origin !== new URL(url).origin) return empty(403);
  if (h.has('Sec-Fetch-Site') && h.get('Sec-Fetch-Site') !== 'same-origin' &&
    !(method === 'GET' && h.get('Sec-Fetch-Site') === 'none')) return empty(403);
  if (h.has('Transfer-Encoding') || (h.get('Content-Length') ?? '0') !== '0') return empty(400);

  const db = env.VISITOR_DB;
  if (!db) return empty(503);
  const now = Date.now();
  const cutoff = now - MONTH;
  const readOnly = h.get('DNT') === '1' || h.get('Sec-GPC') === '1' ||
    /bot\b|crawler|spider|headless|lighthouse|preview/i.test(h.get('User-Agent') ?? '');

  try {
    const statements: Statement[] = [];
    if (method === 'POST' && !readOnly) {
      const id = h.get('X-TechVisual-Visitor') ?? '';
      const idle = h.get('X-TechVisual-Idle-Ms') ?? '';
      if (!UUID.test(id) || !/^\d{1,6}$/.test(idle) || Number(idle) >= LIVE) return empty(400);
      // Server clock only. Delayed or concurrent reports cannot move activity backwards.
      statements.push(db.prepare(`
        DELETE FROM visitors WHERE digest IN (
          SELECT digest FROM visitors WHERE seen_ms <= ? ORDER BY seen_ms LIMIT 256
        )`).bind(cutoff));
      statements.push(db.prepare(`
        INSERT INTO visitors(digest, seen_ms) VALUES (?, ?)
        ON CONFLICT(digest) DO UPDATE SET seen_ms = excluded.seen_ms
        WHERE excluded.seen_ms > visitors.seen_ms`).bind(await digest(id), now - Number(idle)));
    }
    // Subtract expired rows even after a quiet period with no writes. Both
    // ranges use the time index. A D1 batch returns one consistent snapshot.
    statements.push(db.prepare(`
      SELECT total - (SELECT COUNT(*) FROM visitors WHERE seen_ms <= ?) AS monthly,
             (SELECT COUNT(*) FROM visitors WHERE seen_ms > ?) AS live
      FROM visitor_total WHERE singleton = 1`).bind(cutoff, now - LIVE));
    const result = (await db.batch(statements)).at(-1)?.results[0];
    if (!result || !Number.isSafeInteger(result.monthly) || !Number.isSafeInteger(result.live)
        || result.live! < 0 || result.monthly! < result.live!) return empty(503);
    return Response.json({ monthly: result.monthly, live: result.live }, { headers });
  } catch {
    // No raw errors or request details in logs. An outage is not zero visitors.
    return empty(503);
  }
}
