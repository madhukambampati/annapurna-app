/**
 * Kafka lab: one topic ("orders", 6 partitions) and one consumer group
 * ("email-service"). Time moves only with `sleep`, so behaviour is
 * deterministic. Consumers have a fixed throughput; partitions are assigned
 * with a range-style assignor; a rebalance pauses consumption briefly.
 */
import { parseArgs, unknownFlagLines } from '../../platform/terminal/terminal';
import type { LabSim, LabStep } from '../shared/labSim';

export const PARTITIONS = 6;
export const CONSUMER_RATE = 80; // messages per second per consumer
export const REBALANCE_SECONDS = 3;
export const MAX_CONSUMERS = 12;
const TOPIC = 'orders';
const GROUP = 'email-service';

export interface KafkaWorld {
  time: number;
  /** Next offset to be written, per partition. */
  logEnd: number[];
  /** Committed offset of the group, per partition. */
  committed: number[];
  consumers: number;
  /** Messages per second produced by the shop (keyless, spread evenly). */
  traffic: number;
  /** Seconds of consumption pause left after a rebalance. */
  pause: number;
  generation: number;
  /** Round-robin cursor for keyless records. */
  cursor: number;
  events: string[];
}

export const initialKafka = (): KafkaWorld => ({
  time: 0,
  logEnd: [1204, 1198, 1211, 1187, 1203, 1195],
  committed: [1204, 1198, 1211, 1187, 1203, 1195],
  consumers: 2,
  traffic: 80,
  pause: 0,
  generation: 3,
  cursor: 0,
  events: [],
});

const ok = (world: KafkaWorld, lines: string[]): LabStep<KafkaWorld> => ({ world, lines });
const fail = (world: KafkaWorld, lines: string[]): LabStep<KafkaWorld> => ({ world, lines, error: true });
const note = (w: KafkaWorld, e: string): KafkaWorld => (w.events.includes(e) ? w : { ...w, events: [...w.events, e] });

export const consumerId = (i: number) => `email-${i + 1}`;

/** Range assignor: partitions split into contiguous ranges over sorted consumers. */
export function assignment(consumers: number): number[][] {
  const out: number[][] = Array.from({ length: consumers }, () => []);
  if (consumers === 0) return out;
  const per = Math.floor(PARTITIONS / consumers);
  const extra = PARTITIONS % consumers;
  let p = 0;
  for (let c = 0; c < consumers; c++) {
    const n = per + (c < extra ? 1 : 0);
    for (let k = 0; k < n; k++) out[c]!.push(p++);
  }
  return out;
}

export const ownerOf = (consumers: number, partition: number) => assignment(consumers).findIndex((ps) => ps.includes(partition));
export const lagOf = (w: KafkaWorld) => w.logEnd.map((e, i) => e - w.committed[i]!);
export const totalLag = (w: KafkaWorld) => lagOf(w).reduce((a, b) => a + b, 0);

/** Kafka's default partitioner hashes the key (murmur2). This lab uses FNV-1a: same idea, same key → same partition. */
export function partitionFor(key: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h % PARTITIONS;
}

/** Advance one simulated second. */
function step(w: KafkaWorld): KafkaWorld {
  const logEnd = [...w.logEnd];
  let cursor = w.cursor;
  for (let i = 0; i < w.traffic; i++) {
    logEnd[cursor]!++;
    cursor = (cursor + 1) % PARTITIONS;
  }
  const committed = [...w.committed];
  if (w.pause === 0) {
    assignment(w.consumers).forEach((parts) => {
      if (parts.length === 0) return;
      // A consumer shares its throughput between its partitions; unused share is not moved.
      const share = Math.floor(CONSUMER_RATE / parts.length);
      for (const p of parts) committed[p] = Math.min(logEnd[p]!, committed[p]! + share);
    });
  }
  return { ...w, time: w.time + 1, logEnd, committed, cursor, pause: Math.max(0, w.pause - 1) };
}

export function advance(w: KafkaWorld, seconds: number): KafkaWorld {
  let s = w;
  for (let i = 0; i < seconds; i++) s = step(s);
  const lag = totalLag(s);
  if (lag >= 1000) s = note(s, 'lag-1000');
  if (s.traffic >= 300 && lag < 100 && s.events.includes('lag-1000')) s = note(s, 'recovered');
  return s;
}

function describeTopic(): string[] {
  const rows = Array.from({ length: PARTITIONS }, (_, p) => {
    const leader = (p % 3) + 1;
    const replicas = [leader, (leader % 3) + 1, ((leader + 1) % 3) + 1];
    return `\tTopic: ${TOPIC}\tPartition: ${p}\tLeader: ${leader}\tReplicas: ${replicas.join(',')}\tIsr: ${replicas.join(',')}`;
  });
  return [`Topic: ${TOPIC}\tTopicId: 8eY2k1mHQ6GqUe4VnUuYxw\tPartitionCount: ${PARTITIONS}\tReplicationFactor: 3\tConfigs: min.insync.replicas=2,retention.ms=604800000`, ...rows];
}

function describeGroup(w: KafkaWorld): string[] {
  const assign = assignment(w.consumers);
  const header = 'GROUP           TOPIC   PARTITION  CURRENT-OFFSET  LOG-END-OFFSET  LAG    CONSUMER-ID';
  const rows = Array.from({ length: PARTITIONS }, (_, p) => {
    const owner = assign.findIndex((ps) => ps.includes(p));
    const lag = w.logEnd[p]! - w.committed[p]!;
    return `${GROUP.padEnd(16)}${TOPIC.padEnd(8)}${String(p).padEnd(11)}${String(w.committed[p]).padEnd(16)}${String(w.logEnd[p]).padEnd(16)}${String(lag).padEnd(7)}${owner >= 0 ? consumerId(owner) : '-'}`;
  });
  const idle = assign.map((ps, i) => (ps.length === 0 ? consumerId(i) : null)).filter((x): x is string => x !== null);
  const notes = [
    ...(w.pause > 0 ? [`Consumer group '${GROUP}' is rebalancing (generation ${w.generation}).`] : []),
    ...(idle.length ? [`Idle members with no partitions: ${idle.join(', ')}`] : []),
  ];
  return [...notes, ...(notes.length ? [''] : []), header, ...rows];
}

function produce(w: KafkaWorld, argv: string[]): LabStep<KafkaWorld> {
  const { positional, flags, unknown } = parseArgs(argv.slice(1), ['topic', 'key', 'count', 'bootstrap-server'], []);
  if (unknown.length) return fail(w, unknownFlagLines('produce', unknown, ['topic', 'key', 'count']));
  if (positional.length || flags.topic !== TOPIC) return fail(w, [`usage: produce --topic ${TOPIC} [--key <key>] [--count <n>]`]);
  const count = flags.count === undefined ? 1 : Number(flags.count);
  if (!Number.isInteger(count) || count < 1 || count > 1000) return fail(w, ['--count must be a whole number from 1 to 1000']);
  const logEnd = [...w.logEnd];
  const lines: string[] = [];
  let cursor = w.cursor;
  let world = w;
  if (typeof flags.key === 'string') {
    const p = partitionFor(flags.key);
    const first = logEnd[p]!;
    logEnd[p]! += count;
    lines.push(`${count} record${count > 1 ? 's' : ''} with key "${flags.key}" → partition ${p}, offsets ${first}..${logEnd[p]! - 1}`);
    // Event key:<key>:<records so far with this key>; one `--count 2` counts the same as two runs (QA TV-024).
    const before = keyedRecords(w, flags.key);
    world = note(world, `key:${flags.key}:${before + count}`);
  } else {
    const per: number[] = Array(PARTITIONS).fill(0);
    for (let i = 0; i < count; i++) {
      logEnd[cursor]!++;
      per[cursor]!++;
      cursor = (cursor + 1) % PARTITIONS;
    }
    lines.push(`${count} record${count > 1 ? 's' : ''} without a key, spread over partitions: ${per.map((n, p) => `${p}:${n}`).join(' ')}`);
    world = note(world, 'keyless');
  }
  return ok({ ...world, logEnd, cursor }, lines);
}

function scale(w: KafkaWorld, argv: string[]): LabStep<KafkaWorld> {
  const target = argv.length === 3 && argv[1] === 'email-service' ? Number(argv[2]) : NaN;
  if (!Number.isInteger(target) || target < 1 || target > MAX_CONSUMERS) return fail(w, [`usage: scale email-service <1-${MAX_CONSUMERS}>`]);
  if (target === w.consumers) return ok(w, [`email-service already has ${target} consumer${target > 1 ? 's' : ''}.`]);
  const generation = w.generation + 1;
  let world: KafkaWorld = { ...w, consumers: target, pause: REBALANCE_SECONDS, generation };
  world = note(world, `scaled:${target}`);
  if (target > PARTITIONS) world = note(world, 'over-partitions');
  const lines = [`Scaled email-service to ${target} consumer${target > 1 ? 's' : ''}. Group rebalancing (generation ${generation}); consumption pauses for about ${REBALANCE_SECONDS} s.`];
  assignment(target).forEach((ps, i) => lines.push(`  ${consumerId(i)}: ${ps.length ? `partitions ${ps.join(', ')}` : 'no partitions (idle)'}`));
  return ok(world, lines);
}

const HELP = [
  'Supported commands (simulated):',
  `  kafka-topics.sh --describe --topic ${TOPIC}`,
  `  kafka-consumer-groups.sh --describe --group ${GROUP}`,
  `  produce --topic ${TOPIC} [--key <key>] [--count <n>]   (a simplified stand-in for kafka-console-producer.sh)`,
  '  traffic <messages-per-second>      set the shop\'s order rate (normal is 80)',
  `  scale email-service <n>            run n consumer instances (1-${MAX_CONSUMERS})`,
  '  sleep <seconds>                    let simulated time pass (max 300)',
];

const KAFKA_TOOL_FLAGS = ['list', 'describe'];

export function runKafka(w: KafkaWorld, argv: string[]): LabStep<KafkaWorld> {
  const cmd = argv[0]?.replace(/\.sh$/, '');
  const { positional, flags, unknown } = parseArgs(argv.slice(1), ['topic', 'group', 'bootstrap-server'], KAFKA_TOOL_FLAGS);
  if ((cmd === 'kafka-topics' || cmd === 'kafka-consumer-groups') &&
      (positional.length || (flags.list && (flags.topic || flags.group || flags.describe)) ||
      (cmd === 'kafka-topics' ? flags.group : flags.topic))) {
    return fail(w, ['Use --list on its own, or --describe with the topic or group name. Type help for examples.']);
  }
  if (unknown.length && cmd?.startsWith('kafka-') && cmd !== 'kafka-console-producer') return fail(w, unknownFlagLines(cmd, unknown, ['topic', 'group', 'bootstrap-server', ...KAFKA_TOOL_FLAGS]));
  switch (cmd) {
    case undefined:
      return ok(w, []);
    case 'help':
      return ok(w, HELP);
    case 'kafka-topics':
      if (flags.list) return ok(w, ['__consumer_offsets', TOPIC]);
      if (flags.describe && flags.topic === TOPIC) return ok(note(w, 'describe-topic'), describeTopic());
      if (flags.describe && typeof flags.topic === 'string') return fail(w, [`Error while executing topic command : Topic '${flags.topic}' does not exist as expected`]);
      return fail(w, [`usage: kafka-topics.sh --describe --topic ${TOPIC}   (or --list)`]);
    case 'kafka-consumer-groups':
      if (flags.list) return ok(w, [GROUP]);
      if (flags.describe && flags.group === GROUP) {
        let world = note(w, 'describe-group');
        if (totalLag(w) >= 1000) world = note(world, 'saw-lag');
        if (w.consumers > PARTITIONS) world = note(world, 'saw-idle');
        return ok(world, describeGroup(w));
      }
      if (flags.describe && typeof flags.group === 'string') return fail(w, [`Consumer group '${flags.group}' does not exist.`]);
      return fail(w, [`usage: kafka-consumer-groups.sh --describe --group ${GROUP}   (or --list)`]);
    case 'produce':
    case 'kafka-console-producer':
      return produce(w, argv);
    case 'kafka-console-consumer':
      return fail(w, [`Reading would join a new group in this lab and confuse the numbers. Use kafka-consumer-groups.sh --describe --group ${GROUP} to see what email-service has consumed.`]);
    case 'traffic': {
      const rate = Number(argv[1]);
      if (argv.length !== 2 || !Number.isInteger(rate) || rate < 0 || rate > 600) return fail(w, ['usage: traffic <0-600>   (messages per second)']);
      return ok(note({ ...w, traffic: rate }, `traffic:${rate}`), [`Orders now arrive at ${rate} messages per second. The group can process ${Math.min(w.consumers, PARTITIONS) * CONSUMER_RATE}/s with ${w.consumers} consumer${w.consumers > 1 ? 's' : ''}.`]);
    }
    case 'scale':
      return scale(w, argv);
    case 'sleep': {
      const s = Number(argv[1]);
      if (argv.length !== 2 || !Number.isInteger(s) || s < 1 || s > 300) return fail(w, ['usage: sleep <1-300>']);
      const next = advance(w, s);
      return ok(next, [`(${s} simulated seconds pass. Total lag: ${totalLag(next)} messages.)`]);
    }
    default:
      return fail(w, [`${argv[0]}: command not found in this simulation. Type help for the supported commands.`]);
  }
}

/** How many records have been produced with this key so far. */
function keyedRecords(w: KafkaWorld, key: string): number {
  let n = 0;
  for (const e of w.events) {
    const m = /^key:(.+):(\d+)$/.exec(e);
    if (m && m[1] === key) n = Math.max(n, Number(m[2]));
  }
  return n;
}
/** Some key has at least two records, so the learner can see they share a partition. */
const keyedTwice = (w: KafkaWorld) => w.events.some((e) => { const m = /^key:.+:(\d+)$/.exec(e); return !!m && Number(m[1]) >= 2; });

export const KAFKA_SIM: LabSim<KafkaWorld> = {
  initial: initialKafka,
  run: runKafka,
  prompt: () => '$',
  suggestions: () => [`kafka-topics.sh --describe --topic ${TOPIC}`, `kafka-consumer-groups.sh --describe --group ${GROUP}`, 'produce --topic orders --key customer-42', 'sleep 30'],
  terminalLabel: 'Simulated Kafka terminal',
  banner: ['Simulated cluster: 3 brokers, topic "orders" (6 partitions), consumer group "email-service" (2 consumers). Type help for the commands.'],
  simplifications: [
    'Each consumer processes a fixed 80 messages per second; real throughput depends on the work per message, batching and the broker.',
    'Partitions are chosen with an FNV hash of the key. Kafka uses murmur2, so real partition numbers differ, but the rule "same key, same partition" holds.',
    'Rebalancing takes a fixed 3 seconds and stops the whole group (eager rebalancing). Cooperative rebalancing in newer clients pauses less.',
    'There are no broker failures, retries, duplicates or retention deletes in this lab.',
  ],
  checks: {
    describe: (w) => w.events.includes('describe-topic'),
    keys: (w) => keyedTwice(w),
    lag: (w) => w.events.includes('saw-lag'),
    scale: (w) => w.events.includes('recovered'),
    limit: (w) => w.events.includes('saw-idle'),
  },
};
