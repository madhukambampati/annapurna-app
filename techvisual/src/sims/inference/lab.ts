import { benchmark, DEFAULT_SERVING, TARGET_TTFT_MS, type Benchmark, type ServingConfig, type Workload } from './serving';
import { fail, has, note, ok, unknownCommand } from '../shared/kit';
import type { LabSim, LabStep } from '../shared/labSim';

interface Run {
  config: Readonly<ServingConfig>;
  workload: Workload;
  results: Benchmark;
}

export interface InferenceWorld {
  config: ServingConfig;
  last?: Run;
  baseline?: Run;
  events: string[];
}

const initial = (): InferenceWorld => ({ config: { ...DEFAULT_SERVING }, events: [] });
const LAB_HELP = [
  'benchmark <steady|burst>           run the synthetic workload',
  'set scheduler <serial|continuous> change available decode slots',
  'set weights <bf16|int8|int4>        change estimated weight memory',
  'set vram <8|16|24>                  set the device memory in GiB',
  'set prompt <512|2048|8192>         set the base prompt length in tokens',
  'show config | show requests        inspect settings or the latest per-request results',
];

function setConfig(w: InferenceWorld, field: string | undefined, value: string | undefined): LabStep<InferenceWorld> {
  const config = { ...w.config };
  switch (field) {
    case 'scheduler':
      if (value !== 'serial' && value !== 'continuous') return fail(w, [LAB_HELP[1]!]);
      config.scheduler = value;
      break;
    case 'weights':
      if (value !== 'bf16' && value !== 'int8' && value !== 'int4') return fail(w, [LAB_HELP[2]!]);
      config.weights = value;
      break;
    case 'vram':
      if (value !== '8' && value !== '16' && value !== '24') return fail(w, [LAB_HELP[3]!]);
      config.vram = Number(value);
      break;
    case 'prompt':
      if (value !== '512' && value !== '2048' && value !== '8192') return fail(w, [LAB_HELP[4]!]);
      config.promptTokens = Number(value);
      break;
    default:
      return fail(w, ['Unknown setting. Type help for supported settings.']);
  }
  return ok({ ...w, config }, [`${field} = ${value}. Run a fresh benchmark to measure the change.`]);
}

const ms = (value: number | null) => value === null ? 'no completed requests' : `${value} ms`;

function runBenchmark(w: InferenceWorld, workload: Workload): LabStep<InferenceWorld> {
  const results = benchmark(w.config, workload);
  const last: Run = { config: w.config, workload, results };
  const baseline = workload === 'steady' && w.config.scheduler === 'serial' && results.rejected === 0 ? last : w.baseline;
  let world = { ...w, last, baseline };
  const sameConfig = baseline && w.config.weights === baseline.config.weights && w.config.vram === baseline.config.vram
    && w.config.promptTokens === baseline.config.promptTokens;
  if (sameConfig && workload === 'steady' && w.config.scheduler === 'continuous'
      && results.rejected === 0 && results.tokensPerSecond > baseline.results.tokensPerSecond) world = note(world, 'compared');
  if (!results.loaded && w.config.weights === 'bf16' && w.config.vram === 16) world = note(world, 'load-failed');
  if (has(w, 'load-failed') && w.config.vram === 16 && w.config.weights === 'int8' && workload === 'steady'
      && results.completed === results.sent) world = note(world, 'recovered');
  if (workload === 'burst' && results.loaded && results.rejected > 0) world = note(world, 'burst-rejected');

  const lines = [
    `Synthetic ${workload} benchmark | ${w.config.scheduler} | ${w.config.weights} | ${w.config.vram} GiB | ${w.config.promptTokens} prompt tokens (+ fixture variation)`,
    results.loaded ? `Completed ${results.completed}/${results.sent}; rejected ${results.rejected}.` : `Model did not fit: weights and runtime need ${results.residentGiB.toFixed(2)} GiB before KV cache.`,
    `p95 time to first token: ${ms(results.ttftP95)} | p95 total: ${ms(results.totalP95)} | p95 queue: ${ms(results.queueP95)}`,
    `Output throughput: ${results.tokensPerSecond.toFixed(1)} tokens/s | peak waiting queue: ${results.peakQueue}`,
    results.peakGiB === null ? 'Peak reserved VRAM: —' : `Peak reserved VRAM: ${results.peakGiB.toFixed(2)} GiB`,
  ];
  if (world.baseline && sameConfig && w.config.scheduler === 'continuous' && workload === 'steady') {
    lines.push(`Serial baseline: ${world.baseline.results.tokensPerSecond.toFixed(1)} tokens/s, p95 TTFT ${ms(world.baseline.results.ttftP95)}.`);
  } else if (w.config.scheduler === 'continuous' && workload === 'steady' && !results.rejected) {
    lines.push('For a fair comparison, run benchmark steady with serial scheduling first. Keep weights, memory and prompt length the same when switching to continuous.');
  }
  return ok(world, lines);
}

function run(w: InferenceWorld, argv: string[]): LabStep<InferenceWorld> {
  const [cmd, arg, value] = argv;
  switch (cmd) {
    case undefined: return ok(w, []);
    case 'help': return argv.length === 1 ? ok(w, LAB_HELP) : fail(w, ['Usage: help']);
    case 'set': return argv.length === 3 ? setConfig(w, arg, value) : fail(w, ['Usage: set <setting> <value>']);
    case 'benchmark': return argv.length === 2 && (arg === 'steady' || arg === 'burst') ? runBenchmark(w, arg) : fail(w, [LAB_HELP[0]!]);
    case 'show':
      if (argv.length === 2 && arg === 'config') return ok(w, [JSON.stringify(w.config)]);
      if (argv.length === 2 && arg === 'requests') {
        if (!w.last) return fail(w, ['Run a benchmark first.']);
        const last = w.last;
        let world = w;
        if (has(w, 'burst-rejected') && last.workload === 'burst' && last.results.loaded && last.results.rejected > 0) world = note(w, 'inspected');
        return ok(world, last.results.requests.map((row) => `#${row.id} | prompt ${row.input} tokens | ${row.rejection ?? `queue ${row.queueMs} ms, TTFT ${row.ttftMs} ms, total ${row.totalMs} ms`}`));
      }
      return fail(w, ['Usage: show config | show requests']);
    default: return fail(w, unknownCommand(cmd));
  }
}

export const INFERENCE_SIM: LabSim<InferenceWorld> = {
  initial, run,
  prompt: () => 'inference$',
  suggestions: () => ['help', 'benchmark steady', 'show config', 'show requests'],
  terminalLabel: 'Simulated inference benchmark terminal',
  banner: [`Synthetic 8B model on a single simulated GPU. The steady benchmark target is p95 TTFT ≤ ${TARGET_TTFT_MS} ms. Type help for commands.`],
  simplifications: [
    'The scheduler uses fixed simulated 20 ms rounds, one chunked prefill budget and up to four decode slots. Results are illustrative and do not benchmark a real inference engine.',
    'Peak reserved memory includes approximate weights, 2 GiB of runtime overhead and reserved context for each admitted request. Real servers use different paging and allocation policies.',
    'Weight precision changes model residency only here. KV cache stays BF16. Kernel performance and answer quality need separate measurements on real hardware.',
  ],
  checks: {
    baseline: (w) => Boolean(w.baseline),
    compare: (w) => has(w, 'compared'),
    recover: (w) => has(w, 'recovered'),
    overload: (w) => has(w, 'inspected'),
  },
};
