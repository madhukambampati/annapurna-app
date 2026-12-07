import { describe, expect, it } from 'vitest';
import { EVAL_SIM } from '../ai-eval/evaluation';
import { API_SIM } from '../api/shopApi';
import { DB_SIM } from '../database/sql';
import { KAFKA_SIM } from '../kafka/kafka';
import { NETWORK_SIM } from '../networking/network';
import { script, type LabSim } from './labSim';

const SIMS: [string, LabSim<unknown>][] = [
  ['kafka', KAFKA_SIM as LabSim<unknown>],
  ['networking', NETWORK_SIM as LabSim<unknown>],
  ['api-testing', API_SIM as LabSim<unknown>],
  ['ai-evaluation', EVAL_SIM as LabSim<unknown>],
];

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
