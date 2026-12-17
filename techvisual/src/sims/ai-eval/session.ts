import { STORAGE_KEYS } from '../../lib/storage';
import { labSession, record } from '../shared/session';
import { CASES, type EvalWorld } from './evaluation';

const cases = new Set(CASES.map(c => c.id));
const keys = new Set(CASES.flatMap(c => [`3:${c.id}`, `5:${c.id}`]));

function validEvaluation(w: unknown): w is EvalWorld {
  return record(w) && (w.topK === 3 || w.topK === 5) &&
    Array.isArray(w.shown) && w.shown.length <= cases.size &&
    w.shown.every(id => cases.has(id)) && new Set(w.shown).size === w.shown.length &&
    record(w.faithful) && Object.entries(w.faithful).every(([key, v]) => keys.has(key) && typeof v === 'boolean') &&
    record(w.diagnosis) && Object.entries(w.diagnosis).every(([key, v]) => keys.has(key) &&
      (v === 'ok' || v === 'retrieval' || v === 'generation' || v === 'missing'));
}

export const evaluationSession = labSession(STORAGE_KEYS.evaluation, validEvaluation);
