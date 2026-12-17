import { describe, expect, it } from 'vitest';
import { storage, STORAGE_KEYS } from '../../lib/storage';
import { emptyTerminal } from '../../platform/terminal/terminal';
import { kafkaSession } from './session';
import { LABS } from '../../data/labs';
import { script } from '../shared/labSim';
import { assignment, initialKafka, KAFKA_SIM, partitionFor, PARTITIONS, totalLag } from './kafka';

const lab = LABS.find((l) => l.id === 'kafka')!;
const run = (lines: string[]) => script(KAFKA_SIM, lines);

describe('kafka simulation', () => {
  it('range assignment covers every partition exactly once', () => {
    for (let n = 1; n <= 12; n++) {
      const a = assignment(n);
      expect(a.flat().sort()).toEqual([0, 1, 2, 3, 4, 5]);
      expect(a.filter((p) => p.length === 0).length).toBe(Math.max(0, n - PARTITIONS));
    }
    expect(assignment(4)).toEqual([[0, 1], [2, 3], [4], [5]]);
  });

  it('the same key always maps to the same partition', () => {
    expect(partitionFor('customer-42')).toBe(partitionFor('customer-42'));
    const { out } = run(['produce --topic orders --key customer-42', 'produce --topic orders --key customer-42 --count 3']);
    const p = (line: string) => /partition (\d)/.exec(line)![1];
    expect(p(out[0]!)).toBe(p(out[1]!));
  });

  it('normal traffic is handled with two consumers', () => {
    expect(totalLag(run(['sleep 120']).world)).toBe(0);
  });

  it('sale traffic builds lag, uneven assignment still lags, six consumers recover', () => {
    const spike = run(['traffic 300', 'sleep 60']).world;
    expect(totalLag(spike)).toBeGreaterThan(1000);
    let w = KAFKA_SIM.run(spike, ['scale', 'email-service', '5']).world;
    for (let i = 0; i < 4; i++) w = KAFKA_SIM.run(w, ['sleep', '60']).world;
    expect(totalLag(w)).toBeGreaterThan(1000); // one consumer owns two partitions
    w = KAFKA_SIM.run(w, ['scale', 'email-service', '6']).world;
    for (let i = 0; i < 5; i++) w = KAFKA_SIM.run(w, ['sleep', '120']).world;
    expect(totalLag(w)).toBeLessThan(100);
  });

  it('a rebalance pauses consumption', () => {
    const w = KAFKA_SIM.run(initialKafka(), ['scale', 'email-service', '3']).world;
    const after = KAFKA_SIM.run(w, ['sleep', '2']).world;
    expect(totalLag(after)).toBe(160);
  });

  it('describe group reports idle members above the partition count', () => {
    const { out } = run(['scale email-service 8', 'kafka-consumer-groups.sh --describe --group email-service']);
    expect(out.join('\n')).toContain('Idle members with no partitions: email-7, email-8');
  });

  it('rejects bad input', () => {
    expect(KAFKA_SIM.run(initialKafka(), ['scale', 'email-service', '0']).error).toBe(true);
    expect(KAFKA_SIM.run(initialKafka(), ['kafka-topics.sh', '--describe', '--topic', 'payments']).error).toBe(true);
    expect(KAFKA_SIM.run(initialKafka(), ['sleep', '9999']).error).toBe(true);
  });
});

describe('kafka lab tasks', () => {
  it('none pass at the start', () => {
    for (const t of lab.tasks) expect(KAFKA_SIM.checks[t.id]!(initialKafka(), []), t.id).toBe(false);
  });

  it('the hinted commands complete every task', () => {
    const { world } = run([
      'kafka-topics.sh --describe --topic orders',
      'produce --topic orders --key customer-42',
      'produce --topic orders --key customer-42',
      'traffic 300',
      'sleep 30',
      'kafka-consumer-groups.sh --describe --group email-service',
      'scale email-service 6',
      'sleep 120',
      'sleep 120',
      'kafka-consumer-groups.sh --describe --group email-service',
      'scale email-service 8',
      'kafka-consumer-groups.sh --describe --group email-service',
    ]);
    for (const t of lab.tasks) expect(KAFKA_SIM.checks[t.id]!(world, []), t.id).toBe(true);
  });

  it('one produce of two keyed records completes the keys task (QA TV-024)', () => {
    expect(KAFKA_SIM.checks.keys!(run(['produce --topic orders --key customer-42 --count 2']).world, [])).toBe(true);
    expect(KAFKA_SIM.checks.keys!(run(['produce --topic orders --key a', 'produce --topic orders --key b']).world, [])).toBe(false);
    expect(KAFKA_SIM.checks.keys!(run(['produce --topic orders --count 5']).world, [])).toBe(false);
  });
});

it('resumes a rebalance with exact offsets, lag and remaining pause', () => {
  const { world } = run(['traffic 600', 'sleep 10', 'scale email-service 5', 'sleep 1']);
  expect(world.pause).toBe(2);
  const term = emptyTerminal(['Lag is still growing']);
  expect(kafkaSession.save(world, term)).toBe(true);
  expect(kafkaSession.restore()).toEqual({ world, term });
  expect(kafkaSession.clear()).toBe(true);
  expect(kafkaSession.restore()).toBeUndefined();
});

it('rejects corrupted saved partition data and unsafe simulation settings', () => {
  const seed = initialKafka();
  for (const patch of [{ cursor: 6 }, { pause: 4 }, { traffic: 1e9 }, { consumers: 1e9 },
    { logEnd: [] }, { committed: seed.logEnd.map(n => n + 1) }, { events: [null] }]) {
    storage.set(STORAGE_KEYS.kafka, JSON.stringify({ version: 1, world: { ...seed, ...patch }, term: emptyTerminal() }));
    expect(kafkaSession.restore()).toBe('invalid');
  }
  kafkaSession.clear();
});
