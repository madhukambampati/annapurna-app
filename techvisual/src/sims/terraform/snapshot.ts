import { storage, STORAGE_KEYS } from '../../lib/storage';
import { emptyTerminal } from '../../platform/terminal/terminal';
import { labSession, record } from '../shared/session';
import { TF_SIM, IMAGES, validCidr, type Infra, type TfWorld } from './terraform';

const events = new Set(['init', 'planned', 'saw-replace', 'applied', 'replaced', 'aws-sg', 'cat']);
function infra(value: unknown): Infra | undefined {
  if (!value || typeof value !== 'object') return;
  const v = value as Record<string, unknown>;
  if (typeof v.sshCidr !== 'string' || !validCidr(v.sshCidr) || typeof v.bucketPublic !== 'boolean' ||
    typeof v.ami !== 'string' || !IMAGES.some(image => image.id === v.ami) ||
    typeof v.instanceType !== 'string' || !/^[a-z]\d[a-z]?\.(nano|micro|small|medium|large|xlarge)$/.test(v.instanceType)) return;
  return { sshCidr: v.sshCidr, bucketPublic: v.bucketPublic, ami: v.ami, instanceType: v.instanceType };
}
export function restoreWorld(raw: string | null): TfWorld | undefined {
  if (!raw || raw.length > 4096) return;
  try {
    const w = JSON.parse(raw);
    const config = infra(w.config);
    const cloud = infra(w.cloud);
    const savedPlan = w.savedPlan === null ? null : infra(w.savedPlan);
    if (typeof w.initialized !== 'boolean' || !config || !cloud || savedPlan === undefined ||
      typeof w.cloud.manualMysqlRule !== 'boolean' || !Array.isArray(w.events) || !w.events.every((e: unknown) => typeof e === 'string' && events.has(e))) return;
    return { initialized: w.initialized, config, cloud: { ...cloud, manualMysqlRule: w.cloud.manualMysqlRule }, savedPlan, events: [...new Set<string>(w.events)] };
  } catch { return; }
}
function valid(value: unknown): value is TfWorld {
  return record(value) && restoreWorld(JSON.stringify(value)) !== undefined;
}

const session = labSession(STORAGE_KEYS.terraform, valid);

export const terraformSnapshot = {
  ...session,
  restore() {
    const stored = session.restore();
    if (stored !== 'invalid') return stored;
    // Earlier versions saved only the infrastructure. Keep it intact until
    // the next explicit command writes the new format with its transcript.
    const world = restoreWorld(storage.get(STORAGE_KEYS.terraform));
    return world ? { world, term: emptyTerminal(TF_SIM.banner) } : 'invalid' as const;
  },
};
