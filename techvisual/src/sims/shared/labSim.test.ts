import { describe, expect, it } from 'vitest';
import { EVAL_SIM } from '../ai-eval/evaluation';
import { API_SIM } from '../api/shopApi';
import { DB_SIM } from '../database/sql';
import { KAFKA_SIM } from '../kafka/kafka';
import { NETWORK_SIM } from '../networking/network';
import { DOCKER_SIM } from '../docker/docker';
import { GIT_SIM } from '../git/git';
import { INCIDENT_SIM } from '../incident/incident';
import { LINUX_SIM } from '../linux/linux';
import { ML_SIM } from '../ml/ml';
import { SEC_SIM } from '../security/appsec';
import { TF_SIM } from '../terraform/terraform';
import { UI_SIM } from '../ui-tests/uiTests';
import { script, type LabSim } from './labSim';

const SIMS: [string, LabSim<unknown>][] = [
  ['kafka', KAFKA_SIM as LabSim<unknown>],
  ['networking', NETWORK_SIM as LabSim<unknown>],
  ['api-testing', API_SIM as LabSim<unknown>],
  ['ai-evaluation', EVAL_SIM as LabSim<unknown>],
  ['linux-server', LINUX_SIM as LabSim<unknown>],
  ['docker', DOCKER_SIM as LabSim<unknown>],
  ['git', GIT_SIM as LabSim<unknown>],
  ['web-security', SEC_SIM as LabSim<unknown>],
  ['terraform', TF_SIM as LabSim<unknown>],
  ['incident-response', INCIDENT_SIM as LabSim<unknown>],
  ['ui-automation', UI_SIM as LabSim<unknown>],
  ['ml-training', ML_SIM as LabSim<unknown>],
];

/** Every lab's task ids have a check, and every check belongs to a task. */
describe('lab checks match lab tasks', () => {
  for (const [name, sim] of SIMS) {
    it(name, async () => {
      const { LABS } = await import('../../data/labs');
      const lab = LABS.find((l) => l.id === name)!;
      expect(lab, name).toBeDefined();
      expect(Object.keys(sim.checks).sort()).toEqual(lab.tasks.map((t) => t.id).sort());
    });
  }
});

/** QA TV-023: a command the lab does not know must always print something. */
describe('unknown commands always answer', () => {
  for (const [name, sim] of SIMS) {
    it(name, () => {
      for (const line of ['foo', 'ls', 'sudo', 'sudo foo', 'exit', 'cd /tmp', 'HELP', 'kafka-configs.sh', 'curl']) {
        const { out } = script(sim, [line]);
        expect(out.join('').trim(), `${name}: "${line}"`).not.toBe('');
      }
    });
  }
  it('database answers unknown statements', () => {
    expect(script(DB_SIM as LabSim<unknown>, ['SELEC * FROM orders;']).out.join('').trim()).not.toBe('');
  });
});

it.each([
  ['kafka', 'produce --topic orders extra'],
  ['networking', 'ping api.shop.example.com extra'],
  ['ai-evaluation', 'eval list extra'],
  ['web-security', 'patch list extra'],
  ['terraform', 'terraform plan extra'],
  ['incident-response', 'metrics checkout extra'],
  ['ui-automation', 'app fix button-name extra'],
  ['ml-training', 'data fill monthly_spend median extra'],
])('%s rejects extra operands without changing state: %s', (id, line) => {
  const sim = SIMS.find(([name]) => name === id)![1];
  const before = sim.initial();
  const world = id === 'terraform' ? sim.run(before, ['terraform', 'init']).world : before;
  const result = sim.run(world, line.split(' '));
  expect(result.error).toBe(true);
  expect(result.world).toBe(world);
});
