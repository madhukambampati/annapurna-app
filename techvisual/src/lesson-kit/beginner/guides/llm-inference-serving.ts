import { benchmark, DEFAULT_SERVING } from '../../../sims/inference/serving';
import { check, part } from '../guideParts';
import type { Activity } from '../types';

const guide: Activity = {
  heading: 'Watch questions wait, run and stream',
  layout: 'compute',
  see: 'Imagine a translator with one desk. Requests wait for space. The translator reads each prompt before sending back an answer piece by piece.',
  predict: check('If several people ask at once and only one prompt can run, where do the other questions go?', ['Straight to the answer screen', 'Into the waiting line', 'Into the model’s weights'], 1, 'The waiting line holds requests until they can start.', ["A request needs computation before there is an answer to display.", "", "Weights store learned parameters. Which part temporarily holds incoming work?"]),
  interact: 'Follow the requests into the waiting line, model memory and streamed replies. Compare the first-token timing.',
  understand: 'Prefill is the model reading the prompt. Decode is producing the reply. Continuous batching lets the server start new work whenever an active request finishes.',
  practise: 'Switch to multiple active requests. Run the same workload and compare the first-token waiting time and output speed.',
  break: 'Reduce the simulated GPU to 16 GiB. Watch what happens when the weights no longer fit.',
  fix: 'Use smaller INT8 weights and rerun. Check that the model loads and all steady requests finish.',
  validate: check('The weights fit again. What should you check before declaring the service fixed?', ['Whether a chart looks smoother', 'Whether the server has a new name', 'Whether the same workload finishes within the target without dropping requests'], 2, 'Successful startup is only one check. Re-run the same workload and check latency, throughput and rejection counts.', ["Smooth lines can hide dropped requests. Inspect the counts.", "A server name tells you nothing about request latency.", ""]),
  terms: [['GPU', 'A device that can perform many numerical operations at once.'], ['Token', 'A small piece of text a model reads or writes.'], ['TTFT', 'Time from asking to seeing the first piece of the answer.']],
  choices: ['One active request', 'Up to four active requests'], run: 'Advance the serving run', faultLabel: 'Reduce GPU memory to 16 GiB', fixLabel: 'Load smaller model weights', positions: 4,
  frame: ({ input, position, fault, fixed }) => {
    const vram = fault || fixed ? 16 : 24;
    const r = benchmark({ ...DEFAULT_SERVING, vram, scheduler: input ? 'continuous' : 'serial', weights: fixed ? 'int8' : 'bf16' }, 'steady');
    const finished = position >= 3;
    return {
      parts: [
        part('queue', 'tokens', 'Waiting line', position >= 1 ? `Peak waiting: ${r.peakQueue}` : '12 questions arrive', undefined, position >= 1 ? Array.from({ length: r.peakQueue }, (_, n) => `Q${n + 1}`) : []),
        { ...part('gpu', 'gpu', 'Model GPU', `${r.residentGiB.toFixed(1)} GiB of ${vram} GiB budget`, r.loaded ? 'active' : 'bad', [r.loaded ? 'Model ready' : 'Model does not fit', input ? '4 active slots' : '1 active slot']), fill: Math.min(100, r.residentGiB * 100 / vram) },
        part('reply', 'tokens', 'Reply stream', finished ? `${r.completed} of ${r.sent} finished` : position >= 2 && r.loaded ? 'First tokens arriving' : 'Waiting for output', finished && r.loaded ? 'good' : undefined, r.loaded && position >= 2 ? finished ? ['first', 'reply', 'tokens'] : ['first'] : []),
      ],
      packet: { at: r.loaded ? Math.min(position, 2) : 1, label: finished && r.loaded ? 'Streamed tokens' : 'Model request' },
      caption: !r.loaded ? 'The model cannot start. There is no first token to measure.' : finished ? 'The replies finish. The two settings used the same questions.' : ['Questions arrive.', 'Requests wait until memory and a slot are available.', 'The model reads prompts and starts writing replies.'][position]!,
      recovered: finished && r.loaded && r.completed === r.sent && r.rejected === 0,
      result: !r.loaded ? 'Startup failed · insufficient memory' : finished ? `${r.ttftP95} ms p95 first token · ${r.tokensPerSecond.toFixed(1)} tokens/s · ${r.rejected} rejected` : 'Serving in progress',
    };
  },
};

export default guide;
