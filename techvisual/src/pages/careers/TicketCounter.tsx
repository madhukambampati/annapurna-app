import { useState } from 'react';
import { tracePython } from '../../lesson-kit/beginner/pythonTrace';

const example = 'count = 0\nfor ticket in range(3):\n    count = count + 1\nprint(count)';

export function TicketCounter() {
  const [code, setCode] = useState(example);
  const [run, setRun] = useState<ReturnType<typeof tracePython>>();
  const [tried, setTried] = useState<number[]>([]);
  const output = run?.output.join('\n');
  function execute() {
    const result = tracePython(code);
    setRun(result);
    const count = result.frames.filter(f => f.changed === 'ticket').length;
    const values = result.frames.filter(f => f.changed === 'count').map(f => f.memory.find(([key]) => key === 'count')?.[1]);
    const counted = values.length === count + 1 && values.every((n, i) => n === i);
    if (!result.error && [5, 0].includes(count) && counted && result.output.length === 1
        && result.output[0] === String(count) && /^for ticket in range\(/m.test(code) && /^print\(count\)\s*$/m.test(code)) {
      setTried(old => [...new Set([...old, count])]);
    }
  }
  return <section className="counter" aria-label="Python ticket counter">
    <h3>Count support tickets</h3>
    <p>Each ticket is one request for help. The name count holds a number. It starts at zero. The for line repeats the indented line once for each ticket. Each time it adds one. print shows the total. Run it, then change the 3 inside range to 5 and finally 0. Predict the total each time.</p>
    <label>Python practice · local subset
      <textarea rows={4} spellCheck={false} autoCapitalize="off" value={code} maxLength={500} onChange={e => { setCode(e.target.value); setRun(undefined); }} />
    </label>
    <div className="button-row">
      <button className="btn" onClick={execute}>Run Python</button>
      <button className="btn" onClick={() => { setRun(undefined); setCode(example); }}>Restore example</button>
      <a className="study-link" href={`data:text/plain;charset=utf-8,${encodeURIComponent(code)}`} download="count-tickets.py">Save script</a>
    </div>
    <p role="status">{run?.error ? `Line ${run.error.line} · ${run.error.message}` : run ? `Printed output · ${output || 'nothing printed'}` : 'Ready to run.'}</p>
    {run && <p>Count over time · {run.frames.filter(f => f.changed === 'count').map(f => f.memory.find(([key]) => key === 'count')?.[1]).join(' → ')}</p>}
    <p className="small">{tried.includes(5) ? '✓' : '○'} Five tickets · {tried.includes(0) ? '✓' : '○'} Empty queue</p>
  </section>;
}
