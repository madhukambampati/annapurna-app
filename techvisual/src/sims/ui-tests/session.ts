import { STORAGE_KEYS } from '../../lib/storage';
import { count, labSession, list, record, text } from '../shared/session';
import { RULES, type UiWorld } from './uiTests';

function valid(w: unknown): w is UiWorld {
  if (!record(w) || !record(w.cartWait)) return false;
  const wait = w.cartWait;
  return (wait.kind === 'auto' || (wait.kind === 'timeout' && count(wait.ms) && wait.ms >= 100 && wait.ms <= 5000)) &&
    text(w.checkoutLocator, 320) && count(w.runs) &&
    list(w.fixed, RULES.length, rule => RULES.some(r => r === rule));
}

export const uiSession = labSession(STORAGE_KEYS.uiTests, valid);
