import { STORAGE_KEYS } from '../../lib/storage';
import { count, labSession, list, record, text } from '../shared/session';
import type { IncidentWorld } from './incident';

function valid(w: unknown): w is IncidentWorld {
  return record(w) && count(w.now) && w.now >= 20 && w.now < 1_000_000 &&
    (w.rolledBackAt === null || (count(w.rolledBackAt) && w.rolledBackAt <= w.now + 3)) &&
    count(w.checkoutReplicas) && w.checkoutReplicas >= 1 && w.checkoutReplicas <= 20 &&
    list(w.statusPosts, 100, s => text(s, 320)) &&
    (w.rootCause === null || (text(w.rootCause, 1) && /^[abcd]$/.test(w.rootCause)));
}

export const incidentSession = labSession(STORAGE_KEYS.incident, valid);
