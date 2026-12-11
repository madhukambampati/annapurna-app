/** Deterministic teaching model. It estimates memory and simulates a queue; it never runs an LLM. */
export type Scheduler = 'serial' | 'continuous';
export type Weights = 'bf16' | 'int8' | 'int4';
export type Workload = 'steady' | 'burst';

export interface ServingConfig {
  scheduler: Scheduler;
  weights: Weights;
  vram: number;
  promptTokens: number;
}

export const DEFAULT_SERVING: Readonly<ServingConfig> = { scheduler: 'serial', weights: 'bf16', vram: 24, promptTokens: 512 };
export const TARGET_TTFT_MS = 1_000;
const TICK_MS = 20;
const QUEUE_LIMIT = 12;
const PREFILL_PER_TICK = 256;
const BYTES_IN_GIB = 1024 ** 3;
const WEIGHT_BYTES: Record<Weights, number> = { bf16: 2, int8: 1, int4: 0.5 };

/** 32 layers × 8 KV heads × 128 values × 2 tensors × 2 bytes per value. */
export const KV_BYTES_PER_TOKEN = 32 * 8 * 128 * 2 * 2;
const MODEL_PARAMETERS = 8_000_000_000;
const RUNTIME_GIB = 2;

interface Request {
  id: number;
  arrival: number;
  input: number;
  output: number;
}

type Rejection = 'model-does-not-fit' | 'request-does-not-fit' | 'queue-full';

export interface RequestResult extends Request {
  ttftMs: number | null;
  totalMs: number | null;
  queueMs: number | null;
  rejection?: Rejection;
}

interface Active {
  request: Request;
  start: number;
  prefillLeft: number;
  tokens: number;
  firstToken?: number;
}

/** Nearest-rank percentile. Callers distinguish an empty sample from zero latency. */
function p95(values: number[]): number | null {
  const ordered = values.sort((a, b) => a - b);
  return ordered[Math.ceil(ordered.length * 0.95) - 1] ?? null;
}

function rejected(request: Request, rejection: Rejection): RequestResult {
  return { ...request, ttftMs: null, totalMs: null, queueMs: null, rejection };
}

export function benchmark(config: Readonly<ServingConfig>, workload: Workload) {
  const residentGiB = MODEL_PARAMETERS * WEIGHT_BYTES[config.weights] / BYTES_IN_GIB + RUNTIME_GIB;
  const kvBudgetBytes = Math.max(0, (config.vram - residentGiB) * BYTES_IN_GIB);
  const requests: Request[] = Array.from({ length: workload === 'burst' ? 20 : 12 }, (_, i) => ({
    id: i + 1,
    arrival: workload === 'burst' ? Math.floor(i / 5) * 2 : i * 8,
    input: config.promptTokens + (i % 3) * 128,
    output: 16 + (i % 3) * 8,
  }));
  const slots = config.scheduler === 'serial' ? 1 : 4;
  const reservedBytes = (r: Request) => (r.input + r.output) * KV_BYTES_PER_TOKEN;
  const queue: Request[] = [];
  let active: Active[] = [];
  const results: RequestResult[] = [];
  let next = 0;
  let tick = 0;
  let peakQueue = 0;
  let peakReservedBytes = 0;
  let generatedTokens = 0;
  const loaded = residentGiB < config.vram;

  if (!loaded) results.push(...requests.map((r) => rejected(r, 'model-does-not-fit')));

  while ((loaded && next < requests.length) || queue.length > 0 || active.length > 0) {
    while (requests[next]?.arrival === tick) {
      const request = requests[next++]!;
      if (reservedBytes(request) > kvBudgetBytes) results.push(rejected(request, 'request-does-not-fit'));
      else if (queue.length === QUEUE_LIMIT) results.push(rejected(request, 'queue-full'));
      else queue.push(request);
    }

    let reserved = active.reduce((sum, job) => sum + reservedBytes(job.request), 0);
    while (queue.length && active.length < slots && reserved + reservedBytes(queue[0]!) <= kvBudgetBytes) {
      const request = queue.shift()!;
      active.push({ request, start: tick, prefillLeft: request.input, tokens: 0 });
      reserved += reservedBytes(request);
    }
    peakReservedBytes = Math.max(peakReservedBytes, reserved);
    peakQueue = Math.max(peakQueue, queue.length);

    // Decode jobs whose prompts finished processing on an earlier tick.
    // One oldest pending prompt gets the illustrative prefill budget per tick.
    const prefill = active.find((job) => job.prefillLeft > 0);
    for (const job of active) {
      if (job.prefillLeft > 0) continue;
      job.firstToken ??= tick + 1;
      job.tokens++;
      generatedTokens++;
      if (job.tokens !== job.request.output) continue;
      results.push({
        ...job.request,
        ttftMs: (job.firstToken - job.request.arrival) * TICK_MS,
        totalMs: (tick + 1 - job.request.arrival) * TICK_MS,
        queueMs: (job.start - job.request.arrival) * TICK_MS,
      });
    }
    if (prefill) prefill.prefillLeft = Math.max(0, prefill.prefillLeft - PREFILL_PER_TICK);
    active = active.filter((job) => job.tokens < job.request.output);
    tick++;
  }

  const completed = results.filter((row) => row.ttftMs !== null);
  const elapsedMs = tick * TICK_MS;
  return {
    loaded, residentGiB, peakGiB: loaded ? residentGiB + peakReservedBytes / BYTES_IN_GIB : null,
    sent: requests.length, completed: completed.length, rejected: requests.length - completed.length,
    ttftP95: p95(completed.map((row) => row.ttftMs!)),
    totalP95: p95(completed.map((row) => row.totalMs!)),
    queueP95: p95(completed.map((row) => row.queueMs!)),
    tokensPerSecond: elapsedMs ? generatedTokens * 1_000 / elapsedMs : 0,
    peakQueue,
    requests: results.sort((a, b) => a.id - b.id),
  };
}

export type Benchmark = ReturnType<typeof benchmark>;
