import { useState } from 'react';
import { binaryPlan, linearPlan, sortPlan, type RaceStep, type SortStep } from './algorithms';
import { Outline } from './Studio';

const snippets = {
  linear: {
    name: 'Linear search',
    lines: linearPlan,
    active: [1, 2, 3, 4],
    code: [
      'def linear(a, target):',
      '  for i, value in enumerate(a):',
      '    if value == target:',
      '      return i',
      '  return None',
    ],
  },
  binary: {
    name: 'Binary search',
    lines: binaryPlan,
    active: [1, 5, 7, 9, 10],
    code: [
      'def binary(a, target):',
      '  lo, hi = 0, len(a) - 1',
      '  while lo <= hi:',
      '    i = (lo + hi) // 2',
      '    if a[i] > target:',
      '      hi = i - 1',
      '    elif a[i] < target:',
      '      lo = i + 1',
      '    else:',
      '      return i',
      '  return None',
    ],
  },
  sort: {
    name: 'Bubble sort',
    lines: sortPlan,
    active: [2, 4, 5, 1, 9],
    code: [
      'def bubble_sort(a):',
      '  for end in range(len(a) - 1, 0, -1):',
      '    changed = False',
      '    for i in range(end):',
      '      if a[i] > a[i+1]:',
      '        a[i], a[i+1] = a[i+1], a[i]',
      '        changed = True',
      '    if not changed:',
      '      break',
      '  return a',
    ],
  },
};

export function AlgorithmGuide({ step }: { step?: RaceStep | SortStep }) {
  const [selected, switchTo] = useState<'linear' | 'binary'>('linear');
  const sort = step?.kind === 'sort';
  const plan = snippets[sort ? 'sort' : selected];
  const line = sort ? step.line : step?.[selected].line;
  const active = line === undefined ? undefined : plan.active[line];
  return <div className="dsa-guide">
    {!sort && <div className="dsa-switch" role="group" aria-label="Follow an algorithm">
      <button className="btn" type="button" aria-pressed={selected === 'linear'} onClick={() => switchTo('linear')}>Linear steps</button>
      <button className="btn" type="button" aria-pressed={selected === 'binary'} onClick={() => switchTo('binary')}>Binary steps</button>
    </div>}
    <Outline name={plan.name + ' steps'} lines={plan.lines} line={line} />
    <details className="dsa-python">
      <summary>Follow the Python code</summary>
      <p className="small">The list is called a. The letter i stands for a slot number. The marker follows the current step. This code is for reading only.</p>
      <pre><code>{plan.code.map((s, i) => <span key={i} aria-current={active === i ? 'step' : undefined}>
        <b aria-hidden="true">{active === i ? '›' : ' '}</b>{s}{'\n'}
      </span>)}</code></pre>
    </details>
    <p className="muted small">Each check compares two numbers. The counters measure work in steps. Sorting costs extra steps. If a number repeats, either copy is a match.</p>
  </div>;
}
