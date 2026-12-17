import { inferenceSession } from './session';
import type { Lab } from '../../data/labs';
import { StatusRows } from '../shared/StatusRows';
import { TerminalLab } from '../shared/TerminalLab';
import { INFERENCE_SIM, type InferenceWorld } from './lab';
import { TARGET_TTFT_MS } from './serving';

function Panel({ last, baseline }: InferenceWorld) {
  const r = last?.results;
  return (
    <StatusRows
      testId="inference-results"
      caption="Latest synthetic benchmark"
      rows={[
        { label: 'Workload', value: last ? `${last.workload} · ${last.config.scheduler} · ${last.config.weights} · ${last.config.vram} GiB` : 'Run a benchmark', good: null },
        { label: 'Serial baseline', value: baseline
          ? `${baseline.results.tokensPerSecond.toFixed(1)} tokens/s · ${baseline.config.weights} · ${baseline.config.vram} GiB · ${baseline.config.promptTokens} prompt tokens`
          : 'Run a steady workload with serial scheduling', good: null },
        { label: 'Completed', value: r ? `${r.completed} of ${r.sent}` : '—', good: r ? r.rejected === 0 : null },
        { label: 'Time to first token (p95)', value: r?.ttftP95 != null ? `${r.ttftP95} ms` : '—', good: r?.ttftP95 != null ? r.ttftP95 <= TARGET_TTFT_MS : null },
        { label: 'Output throughput', value: r ? `${r.tokensPerSecond.toFixed(1)} tokens/s` : '—', good: null },
        { label: 'Peak reserved VRAM', value: r?.peakGiB != null ? `${r.peakGiB.toFixed(2)} GiB` : '—', good: r ? r.loaded : null },
        { label: 'Peak waiting requests', value: r ? String(r.peakQueue) : '—', good: null },
      ]}
    />
  );
}

export default function InferenceLab({ lab }: { lab: Lab }) {
  return <TerminalLab snapshot={inferenceSession} lab={lab} sim={INFERENCE_SIM} panel={Panel} panelTitle="Inference server" />;
}
