import { STORAGE_KEYS } from '../../lib/storage';
import { labSession, record } from '../shared/session';
import type { InferenceWorld } from './lab';
import { benchmark, type ServingConfig } from './serving';

function config(c: unknown): c is ServingConfig {
  return record(c) && (c.scheduler === 'serial' || c.scheduler === 'continuous') &&
    (c.weights === 'bf16' || c.weights === 'int8' || c.weights === 'int4') &&
    (c.vram === 8 || c.vram === 16 || c.vram === 24) &&
    (c.promptTokens === 512 || c.promptTokens === 2048 || c.promptTokens === 8192);
}

function run(r: unknown, baseline = false) {
  if (!record(r) || !config(r.config) || (r.workload !== 'steady' && r.workload !== 'burst')) return false;
  // Only a complete, comparable synthetic measurement may serve as a baseline.
  const expected = benchmark(r.config, r.workload);
  if (baseline && (r.config.scheduler !== 'serial' || r.workload !== 'steady' || expected.rejected)) return false;
  return JSON.stringify(expected) === JSON.stringify(r.results);
}

function valid(w: unknown): w is InferenceWorld {
  return record(w) && config(w.config) && (w.last === undefined || run(w.last)) &&
    (w.baseline === undefined || run(w.baseline, true));
}

export const inferenceSession = labSession(STORAGE_KEYS.inference, valid);
