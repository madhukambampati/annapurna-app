import { useState } from 'react';
import type { Lab } from '../../data/labs';
import { LabLaunch } from '../shared/LabLaunch';
import { Outline, Player, Row, Stage, Studio } from './Studio';
import { capacity, entries, memoryTrace, outlines, type MemoryStep, type Operation, type Slots } from './structures';
import { usePlayback } from './usePlayback';

const positions = [[165, 25], [85, 87], [245, 87], [40, 150], [130, 150], [200, 150], [290, 150]] as const;

function HeapTree({ slots, focus }: { slots: Slots; focus: number[] }) {
  const description = slots.length ? slots.map((cell, i) =>
    i === 0 ? `Root ${cell!.value}` : `${cell!.value} below ${slots[Math.floor((i - 1) / 2)]!.value}`).join(', ') : 'Empty heap';
  return <svg className="dsa-tree" viewBox="0 0 330 176" role="img" aria-label={description}>
    {positions.slice(1).map(([x, y], i) => {
      const parent = Math.floor(i / 2);
      const [px, py] = positions[parent]!;
      const active = focus.includes(parent) && focus.includes(i + 1) && !!slots[i + 1];
      return <line key={i} x1={px} y1={py} x2={x} y2={y}
        stroke={active ? '#ffdb94' : slots[i + 1] ? '#8cabe1' : '#465479'}
        strokeWidth={active ? 3 : 2} strokeDasharray={slots[i + 1] ? undefined : '4 4'} />;
    })}
    {positions.map(([x, y], i) => <g key={i}>
      <circle cx={x} cy={y} r="20" fill="#101a36" stroke="#6478a4" strokeDasharray="3 3" />
      <text className="dsa-index" x={x + 30} y={y + 5}>{i}</text>
    </g>)}
    {slots.map((cell, i) => {
      const [x, y] = positions[i]!;
      return cell && <g key={cell.id} className="dsa-value" data-tone={focus.includes(i) ? 'active' : 'ready'} transform={`translate(${x} ${y})`}>
        <circle r="20" /><text y="6">{cell.value}</text>
      </g>;
    })}
  </svg>;
}

const names = { insert: 'Array insertion', delete: 'Array deletion', push: 'Heap insertion', pop: 'Minimum removal' };
const initial = { array: [12, 18, 31, 42, 57], heap: [8, 14, 11, 32, 18, 21] };

function Workshop({ lab }: { lab: Lab }) {
  const [lists, save] = useState(initial);
  const [mode, select] = useState<'array' | 'heap'>('array');
  const [operation, choose] = useState<Operation>('insert');
  const [value, setValue] = useState('25');
  const [slot, setSlot] = useState('2');
  const [error, warn] = useState('');
  const [started, begin] = useState(false);
  const timeline = usePlayback<MemoryStep>(lab);
  const heap = mode === 'heap';
  const current = lists[mode];
  const { frame, beginning, locked, finished } = timeline;
  const slots = frame?.slots ?? entries(current);
  const occupied = slots.filter(Boolean).length;
  const focus = frame?.focus ?? [];
  const before = beginning?.slots ?? slots;

  function edit() {
    begin(true);
    warn('');
    timeline.clear();
  }
  function switchMode(next: 'heap' | 'array') {
    if (next === mode) return;
    edit();
    select(next);
    choose(next === 'heap' ? 'push' : 'insert');
    setValue(next === 'heap' ? '3' : '25');
  }
  function run(action: Operation) {
    edit();
    choose(action);
    const trace = memoryTrace(current, action, value, slot);
    if ('error' in trace) return warn(trace.error);
    timeline.start(trace.steps, () => {
      save(lists => ({ ...lists, [mode]: trace.result }));
      if (trace.earned) timeline.pass(action);
    });
  }

  return <section className="dsa-lab" aria-labelledby="memory-title">
    <div className="dsa-top">
      <h2 id="memory-title">Memory workbench</h2>
      <div className="dsa-switch" role="group" aria-label="Structure">
        <button type="button" className="btn" aria-pressed={!heap} disabled={locked} onClick={() => switchMode('array')}>Array</button>
        <button type="button" className="btn" aria-pressed={heap} disabled={locked} onClick={() => switchMode('heap')}>Min-heap</button>
      </div>
    </div>
    <div className="dsa-grid">
      <div className="dsa-edit">
        <p>{heap ? 'A parent is the number above its children. In a min-heap each parent must be smaller than or equal to both children.' :
          'A slot is a position in the array. The first slot is 0. An insertion opens a gap, and a deletion closes one.'}</p>
        {!started && <LabLaunch labId={lab.id} onRun={() => run('insert')} />}
        <fieldset disabled={locked}>
          <legend>{heap ? 'Change the heap' : 'Change the array'}</legend>
          <div className="dsa-inputs">
            {!heap && <label>Slot<input inputMode="numeric" value={slot} onChange={e => { edit(); setSlot(e.target.value); }} /></label>}
            <label>Value (0–99)<input inputMode="numeric" value={value} onChange={e => { edit(); setValue(e.target.value); }} /></label>
          </div>
          <div className="dsa-buttons">
            <button type="button" className="btn btn--primary" onClick={() => run(heap ? 'push' : 'insert')}>{heap ? 'Add value' : 'Insert'}</button>
            <button type="button" className="btn" onClick={() => run(heap ? 'pop' : 'delete')}>{heap ? 'Remove smallest' : 'Delete'}</button>
          </div>
        </fieldset>
        {error && <p role="alert" className="dsa-warning">{error}</p>}
      </div>
      <Stage start={timeline.beginning}>
        <div className="dsa-plate">
          <div className="dsa-line dsa-head"><strong>{frame ? names[operation] : heap ? 'Min-heap' : 'Array'}</strong>
            <span>{occupied} of {capacity} slots used</span></div>
          {heap ? <HeapTree slots={slots} focus={focus} /> :
            <>
              <div className="dsa-line"><span>Before</span><span>{before.length * 4} bytes used</span></div>
              <Row name="Before" slots={before} count={capacity} />
            </>}
          <div className="dsa-line"><span>{heap ? 'Same values in memory' : finished ? 'After' : 'Working array'}</span><span>{occupied * 4} bytes used</span></div>
          <Row name={heap ? 'Heap' : 'Working array'} slots={slots} count={capacity} focus={focus} matched={finished} />
          <div className="dsa-line dsa-tally">
            <span>{heap ? 'Swaps' : 'Shifts'} <strong>{frame?.moves ?? 0}</strong></span>
            <span>Free slots <strong>{capacity - occupied}</strong></span>
          </div>
        </div>
        <p role="status" className="dsa-note" aria-atomic="true">{frame?.note ?? (heap ?
          'The tree and the row show the same numbers. Small labels give their slot numbers.' :
          'Dashed slots are free. Compare the top and bottom rows to see which numbers move.')}</p>
        <Player {...timeline.controls} />
      </Stage>
      <div className="dsa-guide">
        <Outline name={names[operation] + ' steps'} lines={outlines[operation]} line={frame?.line} />
        <p className="muted small">This model reserves 28 bytes of memory. A byte is a unit of storage. Each whole number uses four bytes here, even 0. A dash marks a vacant slot.</p>
      </div>
    </div>
  </section>;
}

export default function StructuresLab({ lab }: { lab: Lab }) {
  return <Studio lab={lab}><Workshop lab={lab} /></Studio>;
}
