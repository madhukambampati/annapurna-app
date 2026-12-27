/**
 * Database lab: a tiny read-only SQL engine with a cost-based planner, enough
 * to show why a query is slow and what an index changes. Supported:
 *   SELECT cols|*|COUNT(*) FROM table [WHERE c op v [AND ...]] [ORDER BY c [ASC|DESC]] [LIMIT n]
 *   EXPLAIN [ANALYZE] SELECT ...
 *   CREATE INDEX name ON table (col[, col]) / DROP INDEX name
 *   \d, \dt, \d table, \di, help
 * Data is generated from a fixed seed, so every learner sees the same rows.
 */
import { createRng } from '../../engine/random';
import { withCommandHelp } from '../shared/commandHelp';
import type { LabSim, LabStep } from '../shared/labSim';

export type Value = number | string;
export type Row = Record<string, Value>;

export interface Table {
  name: string;
  columns: { name: string; type: 'integer' | 'text' | 'date' }[];
  rows: Row[];
}

export interface Index {
  name: string;
  table: string;
  columns: string[];
  /** Created by the schema (primary keys); cannot be dropped in the lab. */
  builtIn?: boolean;
}

export interface DbWorld {
  indexes: Index[];
  events: string[];
  /** The plan of the last query, shown in the panel. */
  last?: { sql: string; query: Select; mode: 'select' | 'explain' | 'analyze'; kind: 'seq' | 'index'; index?: string; examined: number; matched: number; returned: number; ms: number };
}

const STATUSES = ['paid', 'paid', 'paid', 'shipped', 'shipped', 'delivered', 'delivered', 'delivered', 'pending', 'cancelled'];
const COUNTRIES = ['IN', 'US', 'GB', 'DE', 'SG', 'AU', 'CA', 'AE'];
export const ORDER_COUNT = 20000;
export const CUSTOMER_COUNT = 2000;

function buildTables(): Record<string, Table> {
  const rng = createRng(20261206);
  const customers: Row[] = [];
  for (let id = 1; id <= CUSTOMER_COUNT; id++) {
    customers.push({ id, name: `Customer ${id}`, email: `customer${id}@example.com`, country: COUNTRIES[Math.floor(rng() * COUNTRIES.length)]! });
  }
  const orders: Row[] = [];
  for (let id = 1; id <= ORDER_COUNT; id++) {
    // Customer 42 is a busy account: a realistic skew that makes the example clearer.
    const customer_id = rng() < 0.002 ? 42 : 1 + Math.floor(rng() * CUSTOMER_COUNT);
    const day = 1 + Math.floor(rng() * 334);
    const d = new Date(Date.UTC(2026, 0, day));
    orders.push({
      id,
      customer_id,
      status: STATUSES[Math.floor(rng() * STATUSES.length)]!,
      total_cents: 500 + Math.floor(rng() * 25000),
      created_at: d.toISOString().slice(0, 10),
    });
  }
  return {
    orders: {
      name: 'orders',
      columns: [
        { name: 'id', type: 'integer' },
        { name: 'customer_id', type: 'integer' },
        { name: 'status', type: 'text' },
        { name: 'total_cents', type: 'integer' },
        { name: 'created_at', type: 'date' },
      ],
      rows: orders,
    },
    customers: {
      name: 'customers',
      columns: [
        { name: 'id', type: 'integer' },
        { name: 'name', type: 'text' },
        { name: 'email', type: 'text' },
        { name: 'country', type: 'text' },
      ],
      rows: customers,
    },
  };
}

let cache: Record<string, Table> | null = null;
export const tables = () => (cache ??= buildTables());

export const initialDb = (): DbWorld => ({
  indexes: [
    { name: 'orders_pkey', table: 'orders', columns: ['id'], builtIn: true },
    { name: 'customers_pkey', table: 'customers', columns: ['id'], builtIn: true },
  ],
  events: [],
});

// ---------- tokenizer and parser ----------

type Tok = { t: 'word'; v: string } | { t: 'num'; v: number } | { t: 'str'; v: string } | { t: 'op'; v: string } | { t: 'punct'; v: string };

function tokenize(sql: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < sql.length) {
    const c = sql[i]!;
    if (/\s/.test(c)) i++;
    else if (c === "'") {
      let j = i + 1;
      let v = '';
      while (j < sql.length && sql[j] !== "'") v += sql[j++];
      if (j >= sql.length) throw new SqlError('unterminated string literal');
      out.push({ t: 'str', v });
      i = j + 1;
    } else if (/\d/.test(c)) {
      let j = i;
      while (j < sql.length && /\d/.test(sql[j]!)) j++;
      out.push({ t: 'num', v: Number(sql.slice(i, j)) });
      i = j;
    } else if (/[A-Za-z_]/.test(c)) {
      let j = i;
      while (j < sql.length && /[\w.]/.test(sql[j]!)) j++;
      out.push({ t: 'word', v: sql.slice(i, j) });
      i = j;
    } else if (sql.startsWith('<=', i) || sql.startsWith('>=', i) || sql.startsWith('<>', i) || sql.startsWith('!=', i)) {
      out.push({ t: 'op', v: sql.slice(i, i + 2) === '!=' ? '<>' : sql.slice(i, i + 2) });
      i += 2;
    } else if ('=<>'.includes(c)) {
      out.push({ t: 'op', v: c });
      i++;
    } else if ('(),*;-'.includes(c)) {
      out.push({ t: 'punct', v: c });
      i++;
    } else throw new SqlError(`syntax error at or near "${c}"`);
  }
  while (out.length && out[out.length - 1]!.t === 'punct' && out[out.length - 1]!.v === ';') out.pop();
  return out;
}

export class SqlError extends Error {}

export interface Cond {
  col: string;
  op: '=' | '<' | '>' | '<=' | '>=' | '<>';
  val: Value;
}

export interface Select {
  table: string;
  cols: string[] | '*' | 'count';
  where: Cond[];
  order?: { col: string; desc: boolean };
  limit?: number;
}

class P {
  i = 0;
  constructor(private toks: Tok[]) {}
  peek() {
    return this.toks[this.i];
  }
  kw(word: string) {
    const t = this.peek();
    if (t?.t === 'word' && t.v.toUpperCase() === word) {
      this.i++;
      return true;
    }
    return false;
  }
  expectKw(word: string) {
    if (!this.kw(word)) throw new SqlError(`syntax error: expected ${word}${this.peek() ? ` near "${tokText(this.peek()!)}"` : ' at end of input'}`);
  }
  punct(v: string) {
    const t = this.peek();
    if (t?.t === 'punct' && t.v === v) {
      this.i++;
      return true;
    }
    return false;
  }
  ident(): string {
    const t = this.peek();
    if (t?.t !== 'word') throw new SqlError(`syntax error: expected a name${t ? ` near "${tokText(t)}"` : ''}`);
    this.i++;
    return t.v.toLowerCase();
  }
  done() {
    return this.i >= this.toks.length;
  }
}

const tokText = (t: Tok) => String(t.v);

// PostgreSQL resolves an untyped string literal against the other operand
// (https://www.postgresql.org/docs/current/typeconv-oper.html). This lab
// supports signed decimal integers. Keep text and date literals as strings.
function integerLiteral(value: string): number {
  if (!/^[+-]?\d+$/.test(value.trim())) throw new SqlError(`invalid input syntax for type integer: "${value}"`);
  const n = Number(value);
  if (n < -2147483648 || n > 2147483647) throw new SqlError(`value "${value}" is out of range for type integer`);
  return n;
}

function parseSelect(p: P): Select {
  p.expectKw('SELECT');
  if (p.done() || p.kw('FROM')) {
    throw new SqlError('Choose columns after SELECT and before FROM. Try SELECT id FROM orders LIMIT 5; or use * for all columns.');
  }
  let cols: Select['cols'];
  if (p.punct('*')) cols = '*';
  else if (p.kw('COUNT')) {
    if (!(p.punct('(') && p.punct('*') && p.punct(')'))) throw new SqlError('only COUNT(*) is supported');
    cols = 'count';
  } else {
    cols = [p.ident()];
    while (p.punct(',')) cols.push(p.ident());
  }
  p.expectKw('FROM');
  const table = p.ident();
  if (!Object.hasOwn(tables(), table)) throw new SqlError(`relation "${table}" does not exist`);
  const columns = tables()[table]!.columns;
  const where: Cond[] = [];
  if (p.kw('WHERE')) {
    do {
      const col = p.ident();
      const op = p.peek();
      if (op?.t !== 'op') throw new SqlError(`syntax error: expected a comparison after ${col}`);
      p.i++;
      const negative = p.punct('-');
      const v = p.peek();
      if (v?.t !== 'num' && v?.t !== 'str') throw new SqlError(`syntax error: expected a number or a 'quoted string' after ${col} ${op.v}`);
      p.i++;
      if (negative && v.t !== 'num') throw new SqlError('expected a number after "-"');
      const type = columns.find(c => c.name === col)?.type;
      const val = v.t === 'num' ? (negative ? -v.v : v.v) : type === 'integer' ? integerLiteral(v.v) : v.v;
      where.push({ col, op: op.v as Cond['op'], val });
    } while (p.kw('AND'));
    if (p.kw('OR')) throw new SqlError('OR is not supported in this lab; use AND');
  }
  let order: Select['order'];
  if (p.kw('ORDER')) {
    p.expectKw('BY');
    const col = p.ident();
    const desc = p.kw('DESC');
    if (!desc) p.kw('ASC');
    order = { col, desc };
  }
  let limit: number | undefined;
  if (p.kw('LIMIT')) {
    const negative = p.punct('-');
    const n = p.peek();
    if (n?.t !== 'num') throw new SqlError('LIMIT needs a number');
    if (negative && n.v !== 0) throw new SqlError('LIMIT must not be negative');
    p.i++;
    if (!Number.isSafeInteger(n.v)) throw new SqlError('LIMIT exceeds the supported whole number range');
    limit = n.v;
  }
  if (!p.done()) {
    const t = p.peek()!;
    if (t.t === 'word' && ['JOIN', 'GROUP', 'HAVING', 'UNION'].includes(t.v.toUpperCase())) throw new SqlError(`${t.v.toUpperCase()} is not supported in this lab`);
    throw new SqlError(`syntax error at or near "${tokText(t)}"`);
  }
  return { table, cols, where, ...(order ? { order } : {}), ...(limit !== undefined ? { limit } : {}) };
}

// ---------- planner ----------

export interface Plan {
  kind: 'seq' | 'index';
  index?: Index;
  /** Conditions answered by the index. */
  indexConds: Cond[];
  /** Conditions checked row by row afterwards. */
  filter: Cond[];
  estimatedRows: number;
  /** Rows the executor has to look at. */
  examined: number;
  ms: number;
}

const test = (row: Row, c: Cond) => {
  const v = row[c.col]!;
  switch (c.op) {
    case '=':
      return v === c.val;
    case '<>':
      return v !== c.val;
    case '<':
      return v < c.val;
    case '>':
      return v > c.val;
    case '<=':
      return v <= c.val;
    case '>=':
      return v >= c.val;
  }
};

function validate(q: Select): Table {
  const t = tables()[q.table];
  if (!t) throw new SqlError(`relation "${q.table}" does not exist`);
  const names = t.columns.map((c) => c.name);
  const check = (c: string) => {
    if (!names.includes(c)) throw new SqlError(`column "${c}" does not exist`);
  };
  if (Array.isArray(q.cols)) q.cols.forEach(check);
  q.where.forEach((c) => {
    check(c.col);
    const type = t.columns.find((x) => x.name === c.col)!.type;
    if (type === 'integer' && typeof c.val !== 'number') throw new SqlError(`invalid input syntax for type integer: "${c.val}"`);
    if (type !== 'integer' && typeof c.val === 'number') throw new SqlError(`operator does not exist: ${type} ${c.op} integer (put the value in 'quotes')`);
  });
  if (q.order) check(q.order.col);
  return t;
}

/** Choose a plan the way a cost-based planner would, in miniature. */
export function plan(world: DbWorld, q: Select): Plan {
  const t = validate(q);
  const total = t.rows.length;
  const matchAll = (conds: Cond[]) => t.rows.filter((r) => conds.every((c) => test(r, c))).length;
  const estimatedRows = matchAll(q.where);
  const seqMs = total * 0.0021;
  let best: Plan = { kind: 'seq', indexConds: [], filter: q.where, estimatedRows, examined: total, ms: seqMs };
  for (const ix of world.indexes.filter((i) => i.table === t.name)) {
    // Use the leading columns of the index: equality on each, a range allowed on the last one used.
    const used: Cond[] = [];
    for (const col of ix.columns) {
      const eq = q.where.find((c) => c.col === col && c.op === '=');
      if (eq) {
        used.push(eq);
        continue;
      }
      const range = q.where.find((c) => c.col === col && c.op !== '<>' && c.op !== '=');
      if (range) used.push(range);
      break;
    }
    if (used.length === 0) continue;
    const examined = matchAll(used);
    // Random reads through an index cost more per row than a sequential scan.
    const ms = 0.03 + examined * 0.012;
    if (ms < best.ms) best = { kind: 'index', index: ix, indexConds: used, filter: q.where.filter((c) => !used.includes(c)), estimatedRows, examined, ms };
  }
  // LIMIT can end an unordered scan as soon as enough rows pass the filter.
  // ORDER BY requires a sort here. COUNT(*) consumes all matches before the limit.
  if (q.limit === 0) return { ...best, examined: 0, ms: 0 };
  if (q.limit !== undefined && !q.order && q.cols !== 'count' && q.limit <= estimatedRows) {
    let examined = 0;
    let found = 0;
    for (const row of t.rows) {
      if (!best.indexConds.every(c => test(row, c))) continue;
      examined++;
      if (best.filter.every(c => test(row, c))) found++;
      if (found === q.limit) break;
    }
    return { ...best, examined, ms: best.kind === 'seq' ? examined * 0.0021 : 0.03 + examined * 0.012 };
  }
  return best;
}

function returnedRows(q: Select, p: Plan): number {
  const rows = q.cols === 'count' ? 1 : p.estimatedRows;
  return Math.min(rows, q.limit ?? rows);
}

function execute(q: Select): Row[] {
  const t = tables()[q.table]!;
  let rows = t.rows.filter((r) => q.where.every((c) => test(r, c)));
  if (q.order) {
    const { col, desc } = q.order;
    rows = [...rows].sort((a, b) => (a[col]! < b[col]! ? -1 : a[col]! > b[col]! ? 1 : 0) * (desc ? -1 : 1));
  }
  if (q.cols === 'count') rows = [{ count: rows.length }];
  if (q.limit !== undefined) rows = rows.slice(0, q.limit);
  return rows;
}

// ---------- output ----------

function render(cols: string[], rows: Row[], max = 15): string[] {
  const widths = cols.map((c) => Math.max(c.length, ...rows.slice(0, max).map((r) => String(r[c]).length)));
  const line = (vals: string[]) => ' ' + vals.map((v, i) => v.padEnd(widths[i]!)).join(' | ');
  const out = [line(cols), '-' + widths.map((w) => '-'.repeat(w)).join('-+-') + '-', ...rows.slice(0, max).map((r) => line(cols.map((c) => String(r[c]))))];
  if (rows.length > max) out.push(` … ${rows.length - max} more rows not shown`);
  out.push(`(${rows.length} row${rows.length === 1 ? '' : 's'})`);
  return out;
}

const fmtCond = (c: Cond) => `(${c.col} ${c.op} ${typeof c.val === 'string' ? `'${c.val}'::text` : c.val})`;

function explainLines(q: Select, p: Plan, analyze: boolean): string[] {
  const rows = q.limit === 0 ? 0 : q.order || q.cols === 'count' ? p.estimatedRows : returnedRows(q, p);
  const actual = analyze ? ` (actual rows=${rows} loops=1)` : '';
  const out: string[] = [];
  if (p.kind === 'seq') {
    out.push(`Seq Scan on ${q.table}  (rows=${rows})${actual}`);
    if (p.filter.length) out.push(`  Filter: ${p.filter.map(fmtCond).join(' AND ')}`);
    if (analyze && p.filter.length) out.push(`  Rows Removed by Filter: ${p.examined - rows}`);
  } else {
    out.push(`Index Scan using ${p.index!.name} on ${q.table}  (rows=${rows})${actual}`);
    out.push(`  Index Cond: ${p.indexConds.map(fmtCond).join(' AND ')}`);
    if (p.filter.length) out.push(`  Filter: ${p.filter.map(fmtCond).join(' AND ')}`);
    if (analyze && p.filter.length) out.push(`  Rows Removed by Filter: ${p.examined - rows}`);
  }
  if (analyze) {
    out.push(`Rows examined: ${p.examined}`);
    out.push(`Execution Time: ${p.ms.toFixed(3)} ms (simulated)`);
  }
  if (q.cols === 'count') out.unshift('Aggregate  (rows=1)');
  if (q.order) out.unshift('Sort by ' + q.order.col);
  if (q.limit !== undefined) out.unshift(`Limit  (rows=${returnedRows(q, p)})`);
  return out;
}

// ---------- commands ----------

const ok = (world: DbWorld, lines: string[]): LabStep<DbWorld> => ({ world, lines });
const fail = (world: DbWorld, lines: string[]): LabStep<DbWorld> => ({ world, lines, error: true });
const note = (w: DbWorld, e: string): DbWorld => (w.events.includes(e) ? w : { ...w, events: [...w.events, e] });

/** Record what the learner has learned from a plan, for the task checks. */
function learn(w: DbWorld, q: Select, p: Plan, analyze: boolean): DbWorld {
  if (q.table !== 'orders' || q.cols === 'count' || returnedRows(q, p) < p.estimatedRows) return w;
  const customer = q.where.some(c => c.col === 'customer_id' && c.op === '=' && c.val === 42);
  if (customer && q.where.length === 1) {
    if (p.kind === 'index') return note(w, 'index-customer');
    // Only EXPLAIN ANALYZE reports the simulated rows examined.
    if (analyze) return note(w, 'seq-customer');
  }
  const statusIndexed = w.indexes.some(i => i.table === 'orders' && i.columns[0] === 'status');
  const statusIs = (value: string) => q.where.some(c => c.col === 'status' && c.op === '=' && c.val === value);
  if (q.where.length === 1 && statusIs('paid') && statusIndexed && p.kind === 'seq') return note(w, 'index-ignored');
  if (customer && statusIs('pending') && p.kind === 'index' && p.filter.length === 0 && p.indexConds.length === 2) {
    return note(w, 'composite-exact');
  }
  return w;
}

function createIndex(w: DbWorld, sql: string): LabStep<DbWorld> {
  const m = /^create\s+index\s+(?:if\s+not\s+exists\s+)?(?:concurrently\s+)?([a-z_][\w]*)\s+on\s+([a-z_]\w*)\s*\(\s*([a-z_]\w*(?:\s*,\s*[a-z_]\w*)*)\s*\)\s*;?$/i.exec(sql);
  if (!m) return fail(w, ['syntax: CREATE INDEX name ON table (column[, column]);']);
  const [, name, table, colList] = m;
  const t = Object.hasOwn(tables(), table!.toLowerCase()) ? tables()[table!.toLowerCase()] : undefined;
  if (!t) return fail(w, [`ERROR:  relation "${table}" does not exist`]);
  const cols = colList!.split(',').map((c) => c.trim().toLowerCase());
  const bad = cols.find((c) => !t.columns.some((x) => x.name === c));
  if (bad) return fail(w, [`ERROR:  column "${bad}" does not exist`]);
  if (w.indexes.some((i) => i.name === name!.toLowerCase())) return fail(w, [`ERROR:  relation "${name}" already exists`]);
  if (w.indexes.length >= 8) return fail(w, ['This lab allows up to 8 indexes. Every index slows down writes and uses disk: drop the ones you do not need.']);
  const ix: Index = { name: name!.toLowerCase(), table: t.name, columns: cols };
  return ok(note({ ...w, indexes: [...w.indexes, ix] }, `created:${cols.join(',')}`), ['CREATE INDEX']);
}

function dropIndex(w: DbWorld, sql: string): LabStep<DbWorld> {
  const m = /^drop\s+index\s+(?:if\s+exists\s+)?([a-z_]\w*)\s*;?$/i.exec(sql);
  if (!m) return fail(w, ['syntax: DROP INDEX name;']);
  const name = m[1]!.toLowerCase();
  const ix = w.indexes.find((i) => i.name === name);
  if (!ix) return fail(w, [`ERROR:  index "${name}" does not exist`]);
  if (ix.builtIn) return fail(w, [`ERROR:  cannot drop index ${name} because constraint ${name} on table ${ix.table} requires it`]);
  return ok({ ...w, indexes: w.indexes.filter((i) => i !== ix) }, ['DROP INDEX']);
}

const HELP = [
  'This SQL console is simulated (PostgreSQL-style output). Supported:',
  '  SELECT col, … | * | COUNT(*) FROM table [WHERE col = value [AND …]] [ORDER BY col [DESC]] [LIMIT n];',
  '  EXPLAIN SELECT …;            the plan the database would use',
  '  EXPLAIN ANALYZE SELECT …;    the plan plus rows examined and time',
  '  CREATE INDEX name ON table (column[, column]);',
  '  DROP INDEX name;',
  '  \\d or \\dt   list tables     \\d orders   describe a table     \\di   list indexes',
  '  \\? or \\h   show this guide. The lab also accepts help, -h and --help.',
  "Text values go in single quotes: WHERE status = 'paid'. Tables: orders (20,000 rows), customers (2,000 rows).",
  "For integer columns, both customer_id = 42 and customer_id = '42' work. LIMIT takes a non-negative whole number.",
];

export function runSql(w: DbWorld, argv: string[]): LabStep<DbWorld> {
  const line = (argv[0] ?? '').trim();
  if (argv.length > 1) return fail(w, ['Enter one SQL statement at a time.']);
  if (!line) return ok(w, []);
  const lower = line.toLowerCase().replace(/;$/, '').trim();
  if (['help', '\\?', '\\h', '-h', '--help'].includes(lower)) return { ...ok(w, HELP), help: true };
  // In psql bare \d lists visible relations. This simulation only has tables.
  if (lower === '\\d' || lower === '\\dt') {
    const rows = Object.values(tables()).map(t => ({ schema: 'public', name: t.name, type: 'table', rows: t.rows.length }));
    return ok(note(w, 'dt'), render(['schema', 'name', 'type', 'rows'], rows));
  }
  if (lower === '\\di') return ok(note(w, 'di'), render(['name', 'table', 'columns'], w.indexes.map((i) => ({ name: i.name, table: i.table, columns: i.columns.join(', ') }))));
  if (/^\\d\s/.test(lower)) {
    const table = lower.slice(2).trim();
    if (!/^[a-z_]\w*$/.test(table)) return fail(w, ['Use one table name after \\d, for example \\d orders. Type \\d alone to list tables.']);
    const t = Object.hasOwn(tables(), table) ? tables()[table] : undefined;
    if (!t) return fail(w, ['Did not find any relation named "' + table + '". Type \\d to list tables.']);
    const ix = w.indexes.filter((i) => i.table === t.name);
    return ok(note(w, `d:${t.name}`), [
      `Table "public.${t.name}"`,
      ...render(['column', 'type'], t.columns.map((c) => ({ column: c.name, type: c.type }))).slice(0, -1),
      'Indexes:',
      ...ix.map((i) => `    "${i.name}" ${i.builtIn ? 'PRIMARY KEY, ' : ''}btree (${i.columns.join(', ')})`),
    ]);
  }
  if (lower.startsWith('\\')) return fail(w, ['Unsupported command or extra argument. Try \\d, \\d orders, \\dt, \\di or \\? for help.']);
  if (/^create\s+index/i.test(line)) return createIndex(w, line);
  if (/^drop\s+index/i.test(line)) return dropIndex(w, line);
  if (/^(insert|update|delete|drop|alter|truncate|create)\b/i.test(line)) {
    return fail(w, ['This lab database is read-only apart from CREATE INDEX and DROP INDEX, so every learner sees the same data.']);
  }
  try {
    const p = new P(tokenize(line));
    let analyze = false;
    let explain = false;
    if (p.kw('EXPLAIN')) {
      explain = true;
      analyze = p.kw('ANALYZE');
    }
    const q = parseSelect(p);
    const pl = plan(w, q);
    const world: DbWorld = {
      ...(explain ? learn(note(w, 'explain'), q, pl, analyze) : note(w, 'select')),
      last: {
        sql: line, query: q, mode: analyze ? 'analyze' : explain ? 'explain' : 'select',
        kind: pl.kind, ...(pl.index ? { index: pl.index.name } : {}),
        examined: pl.examined, matched: pl.estimatedRows, returned: returnedRows(q, pl), ms: pl.ms,
      },
    };
    if (explain) return ok(world, explainLines(q, pl, analyze));
    const rows = execute(q);
    if (q.cols === 'count') return ok(world, render(['count'], rows));
    const cols = q.cols === '*' ? tables()[q.table]!.columns.map((c) => c.name) : q.cols;
    return ok(world, [...render(cols, rows), `Time: ${pl.ms.toFixed(3)} ms (simulated)`]);
  } catch (e) {
    if (e instanceof SqlError) return fail(w, [`ERROR:  ${e.message}`]);
    throw e;
  }
}

export const DB_SIM: LabSim<DbWorld> = {
  initial: initialDb,
  run: withCommandHelp('sql', runSql),
  raw: true,
  prompt: () => 'shop=>',
  suggestions: () => ['\\d orders', 'EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id = 42;', 'help'],
  terminalLabel: 'Simulated SQL console',
  banner: ['psql (simulated) — connected to database "shop". Type help for what this console supports.'],
  simplifications: [
    'The planner compares two costs (sequential scan and index scan) with fixed numbers. PostgreSQL uses statistics, page counts and many more plan types.',
    'Times are computed from rows examined, not measured. Real times depend on caching, disks and concurrency.',
    'Only single-table SELECT with AND conditions is supported: no joins, GROUP BY or writes.',
    'Creating an index is instant here. On a large real table it takes time and, without CONCURRENTLY, blocks writes.',
  ],
  checks: {
    explore: (w) => w.events.includes('d:orders'),
    slow: (w) => w.events.includes('seq-customer'),
    index: (w) => w.events.includes('index-customer'),
    selectivity: (w) => w.events.includes('index-ignored'),
    composite: (w) => w.events.includes('composite-exact'),
  },
};
