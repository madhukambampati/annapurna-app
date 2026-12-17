import { afterEach, expect, it } from 'vitest';
import { LAB_STORAGE_KEYS, STORAGE_KEYS, storage } from '../../lib/storage';
import { emptyProgress } from '../../platform/progress/model';
import { createProgressStore } from '../../platform/progress/store';
import { emptyTerminal } from '../../platform/terminal/terminal';
import { INCIDENT_SIM } from '../incident/incident';
import { incidentSession } from '../incident/session';
import { INFERENCE_SIM } from '../inference/lab';
import { inferenceSession } from '../inference/session';
import { ML_SIM } from '../ml/ml';
import { mlSession } from '../ml/session';
import { SEC_SIM } from '../security/appsec';
import { securitySession } from '../security/session';
import { terraformSnapshot } from '../terraform/snapshot';
import { TF_SIM } from '../terraform/terraform';
import { uiSession } from '../ui-tests/session';
import { UI_SIM } from '../ui-tests/uiTests';
import { script } from './labSim';

const term = { ...emptyTerminal(['sample log']), history: ['help'] };
afterEach(() => localStorage.clear());

it('resumes a measured serial baseline across reload, then requires an equivalent continuous run', () => {
  const { world } = script(INFERENCE_SIM, ['benchmark steady', 'set scheduler continuous']);
  expect(inferenceSession.save(world, term)).toBe(true);
  const restored = inferenceSession.restore();
  if (!restored || restored === 'invalid') throw Error('missing inference session');
  expect(restored.term).toEqual(term);
  expect(INFERENCE_SIM.checks.compare!(restored.world, [])).toBe(false);
  const result = INFERENCE_SIM.run(restored.world, ['benchmark', 'steady']);
  expect(INFERENCE_SIM.checks.compare!(result.world, [])).toBe(true);
  expect(result.lines.join(' ')).toContain('Serial baseline:');
  const changed = script(INFERENCE_SIM, ['benchmark steady', 'set prompt 2048', 'benchmark steady',
    'set scheduler continuous', 'benchmark steady']);
  expect(INFERENCE_SIM.checks.compare!(changed.world, [])).toBe(true);
  const stored = JSON.parse(storage.get(STORAGE_KEYS.inference)!);
  stored.world.baseline.results.tokensPerSecond = -1;
  storage.set(STORAGE_KEYS.inference, JSON.stringify(stored));
  expect(inferenceSession.restore()).toBe('invalid');
});

it('keeps old Terraform plans on load and adds history on the next save', () => {
  const { world } = script(TF_SIM, ['terraform init', 'set bucket.block_public true', 'terraform plan -out tf.plan']);
  const previous = JSON.stringify(world);
  storage.set(STORAGE_KEYS.terraform, previous);
  expect(terraformSnapshot.restore()).toMatchObject({ world, term: { history: [] } });
  expect(storage.get(STORAGE_KEYS.terraform)).toBe(previous);
  expect(terraformSnapshot.save(world, term)).toBe(true);
  expect(terraformSnapshot.restore()).toEqual({ world, term });
  expect(terraformSnapshot.clear()).toBe(true);
  expect(terraformSnapshot.restore()).toBeUndefined();
});

it('round trips incident clock, patches, a fitted model and UI test evidence', () => {
  const incident = script(INCIDENT_SIM, ['alerts', 'rollback checkout', 'sleep 5']).world;
  expect(incident.rolledBackAt).toBe(23);
  expect(incidentSession.save(incident, term)).toBe(true);
  expect(incidentSession.restore()).toEqual({ world: incident, term });
  const security = script(SEC_SIM, ['patch apply ownership-check']).world;
  expect(security.patched).toContain('ownership-check');
  expect(securitySession.save(security, term)).toBe(true);
  expect(securitySession.restore()).toEqual({ world: security, term });
  const trained = script(ML_SIM, ['data fill monthly_spend median', 'data drop cancellation_date',
    'train --model tree --max-depth 5', 'deploy', 'monitor --week 8']).world;
  expect(trained.deployed).toBeTruthy();
  expect(mlSession.save(trained, term)).toBe(true);
  expect(mlSession.restore()).toEqual({ world: trained, term });
  const tests = script(UI_SIM, ['app fix button-name', 'npx playwright test']).world;
  expect(tests.runs).toBe(1);
  expect(uiSession.save(tests, term)).toBe(true);
  expect(uiSession.restore()).toEqual({ world: tests, term });
});

it.each([
  [STORAGE_KEYS.ml, mlSession, { ...ML_SIM.initial(), model: {} }],
  [STORAGE_KEYS.uiTests, uiSession, { ...UI_SIM.initial(), cartWait: null }],
  [STORAGE_KEYS.incident, incidentSession, { ...INCIDENT_SIM.initial(), statusPosts: [false] }],
  [STORAGE_KEYS.security, securitySession, { ...SEC_SIM.initial(), patched: ['__proto__'] }],
  [STORAGE_KEYS.inference, inferenceSession, { ...INFERENCE_SIM.initial(), baseline: { config: {} } }],
] as const)('handles a broken %s snapshot without awarding credit', (key, session, world) => {
  storage.set(key, JSON.stringify({ version: 1, world, term }));
  expect(session.restore()).toBe('invalid');
  expect(session.clear()).toBe(true);
  expect(session.restore()).toBeUndefined();
});

it('clears all 15 full terminal workspaces on progress import or deletion', () => {
  const keys = Object.values(LAB_STORAGE_KEYS);
  expect(new Set(keys).size).toBe(15);
  const store = createProgressStore(storage);
  for (const operation of ['replace', 'clearAll']) {
    for (const key of keys) storage.set(key, 'local-only-work');
    if (operation === 'replace') expect(store.replace(emptyProgress())).toBe('restored');
    else expect(store.clearAll()).toBe(true);
    expect(keys.filter(k => storage.get(k) !== null)).toEqual([]);
  }
});
