import { STORAGE_KEYS } from '../../lib/storage';
import { count, labSession, record } from '../shared/session';
import { initialKafka, MAX_CONSUMERS, PARTITIONS, REBALANCE_SECONDS, type KafkaWorld } from './kafka';

const seed = initialKafka();

function validOffsets(offsets: unknown): offsets is number[] {
  return Array.isArray(offsets) && offsets.length === PARTITIONS &&
    offsets.every((offset, i) => count(offset) && offset >= seed.committed[i]!);
}

function validKafka(w: unknown): w is KafkaWorld {
  if (!record(w)) return false;
  const { logEnd, committed } = w;
  // Traffic drives a loop and consumers drives allocation, so enforce the
  // same limits on reload as when changing either setting in the console.
  return count(w.time) && count(w.generation) && w.generation >= seed.generation &&
    count(w.traffic) && w.traffic <= 600 &&
    count(w.consumers) && w.consumers >= 1 && w.consumers <= MAX_CONSUMERS &&
    count(w.pause) && w.pause <= REBALANCE_SECONDS && count(w.cursor) && w.cursor < PARTITIONS &&
    validOffsets(logEnd) && validOffsets(committed) && committed.every((offset, i) => offset <= logEnd[i]!);
}

export const kafkaSession = labSession(STORAGE_KEYS.kafka, validKafka);
