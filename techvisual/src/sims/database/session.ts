import { STORAGE_KEYS } from '../../lib/storage';
import { count, labSession, list, record, text } from '../shared/session';
import { initialDb, tables, type DbWorld } from './sql';

function validPlan(last: unknown) {
  if (!record(last) || !record(last.query)) return false;
  const q = last.query;
  return text(last.sql) && (last.mode === 'select' || last.mode === 'explain' || last.mode === 'analyze') &&
    (last.kind === 'seq' || last.kind === 'index') && (last.index === undefined || text(last.index)) &&
    count(last.examined) && count(last.matched) && count(last.returned) &&
    typeof last.ms === 'number' && Number.isFinite(last.ms) && last.ms >= 0 &&
    (q.table === 'orders' || q.table === 'customers') && (q.cols === '*' || q.cols === 'count' || list(q.cols, 100, c => text(c))) &&
    (q.limit === undefined || count(q.limit)) &&
    (q.order === undefined || (record(q.order) && text(q.order.col) && typeof q.order.desc === 'boolean')) &&
    list(q.where, 50, c => record(c) && text(c.col) && text(c.op) && ['=', '<', '>', '<=', '>=', '<>'].includes(c.op) &&
      (text(c.val) || Number.isFinite(c.val)));
}

function validDatabase(w: unknown): w is DbWorld {
  if (!record(w) || !Array.isArray(w.indexes) || (w.last !== undefined && !validPlan(w.last))) return false;
  const indexes: unknown[] = w.indexes;
  return initialDb().indexes.every((seed, i) => JSON.stringify(indexes[i]) === JSON.stringify(seed)) &&
    list(indexes, 8, ix => {
      if (!record(ix) || !text(ix.name) || (ix.table !== 'orders' && ix.table !== 'customers') ||
        (ix.builtIn !== undefined && typeof ix.builtIn !== 'boolean') || !Array.isArray(ix.columns) || !ix.columns.length) return false;
      const table = tables()[ix.table]!;
      return list(ix.columns, 100, col => table.columns.some(c => c.name === col));
    });
}

export const databaseSession = labSession(STORAGE_KEYS.database, validDatabase);
