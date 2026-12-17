import { STORAGE_KEYS } from '../../lib/storage';
import { count, labSession, list, record } from '../shared/session';
import { COLUMNS, type MlWorld } from './ml';

function accuracy(v: unknown) {
  return typeof v === 'number' && v >= 0 && v <= 1;
}

function model(v: unknown) {
  return v === null || (record(v) && typeof v.recent === 'boolean' && typeof v.leak === 'boolean' &&
    accuracy(v.train) && accuracy(v.val) && ((v.kind === 'logistic' && v.depth === null) ||
      (v.kind === 'tree' && count(v.depth) && v.depth >= 1 && v.depth <= 20)));
}

function valid(w: unknown): w is MlWorld {
  return record(w) && typeof w.filled === 'boolean' && count(w.testLooks) && count(w.week) && w.week <= 12 &&
    list(w.dropped, COLUMNS.length, col => col !== 'churned' && COLUMNS.some(c => c === col)) &&
    model(w.model) && model(w.deployed);
}

export const mlSession = labSession(STORAGE_KEYS.ml, valid);
