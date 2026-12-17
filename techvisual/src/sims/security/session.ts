import { STORAGE_KEYS } from '../../lib/storage';
import { labSession, list, record } from '../shared/session';
import { PATCHES, type SecWorld } from './appsec';

function valid(w: unknown): w is SecWorld {
  return record(w) && typeof w.rotated === 'boolean' &&
    list(w.patched, Object.keys(PATCHES).length, p => typeof p === 'string' && Object.hasOwn(PATCHES, p));
}

export const securitySession = labSession(STORAGE_KEYS.security, valid);
