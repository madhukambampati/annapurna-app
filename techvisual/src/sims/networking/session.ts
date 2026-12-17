import { STORAGE_KEYS } from '../../lib/storage';
import { labSession, record } from '../shared/session';
import type { NetWorld } from './network';

function validNetwork(w: unknown): w is NetWorld {
  return record(w) && (w.host === 'laptop' || w.host === 'api-server') &&
    typeof w.hostsStale === 'boolean' && typeof w.port443Open === 'boolean';
}

export const networkSession = labSession(STORAGE_KEYS.networking, validNetwork);
