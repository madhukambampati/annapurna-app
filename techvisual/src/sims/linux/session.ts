import { STORAGE_KEYS } from '../../lib/storage';
import { labSession, list, record } from '../shared/session';
import { initialLinux, type LinuxWorld } from './linux';

const procs = initialLinux().procs;
function validServer(w: unknown): w is LinuxWorld {
  if (!record(w) || (w.debugGb !== 0 && w.debugGb !== 11.1) || typeof w.debugDeleted !== 'boolean' ||
    typeof w.backupExec !== 'boolean' || (w.shopApi !== 'active' && w.shopApi !== 'failed')) return false;
  return list(w.procs, 12, p => record(p) && procs.some(seed =>
    (p.pid === seed.pid || (p.pid === 3301 && seed.pid === 1290)) &&
    p.user === seed.user && p.cmd === seed.cmd && p.cpu === seed.cpu && p.mem === seed.mem && p.stuck === seed.stuck));
}

export const serverSession = labSession(STORAGE_KEYS.linux, validServer);
