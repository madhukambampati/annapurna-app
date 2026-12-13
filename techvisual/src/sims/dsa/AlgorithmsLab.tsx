import { useState } from 'react';
import type { Lab } from '../../data/labs';
import { LabLaunch } from '../shared/LabLaunch';
import { Player, Row, Stage, Studio } from './Studio';
import { AlgorithmGuide } from './AlgorithmGuide';
import { entries, validNumber } from './structures';
import { bubbleSort, inOrder, ordered, race, readList, unordered,
  type Probe, type RaceStep, type SortStep } from './algorithms';
import { usePlayback } from './usePlayback';

function Lane({ name, values, probe }: { name: string; values: number[]; probe: Probe }) {
  const state = probe.found ? 'Found' : probe.low > probe.high ? 'Missed' : probe.checks === 0 ? 'Ready' : 'Searching';
  return <div className="dsa-lane">
    <div className="dsa-line"><strong>{name}</strong><span data-state={state}>{state} · {probe.checks} {probe.checks === 1 ? 'check' : 'checks'}</span></div>
    <Row name={name} slots={entries(values)} focus={[probe.index]} from={probe.low} to={probe.high} matched={probe.found} />
    <p>{probe.note}</p>
  </div>;
}

function SortView({ step }: { step: SortStep }) {
  const max = Math.max(...step.slots.map(s => s.value), 1);
  return <>
    <div className="dsa-line"><strong>Bubble sort</strong><span>{step.checks} checks · {step.swaps} swaps</span></div>
    <svg viewBox="0 0 330 120" className="dsa-bars" aria-hidden="true">
      {[24, 49, 74, 99].map(y => <line key={y} x1="0" x2="330" y1={y} y2={y} stroke="#3a4467" strokeDasharray="2 3" />)}
      {step.slots.map(({ id, value }, i) => {
        const height = 110 * value / max;
        return <g key={id} className="dsa-value" transform={`translate(${165 + (i - (step.slots.length - 1) / 2) * 47} 118)`}
          data-tone={i >= step.sortedFrom ? 'done' : step.pair.includes(i) ? 'active' : 'ready'}>
          <rect x="-14" y={-height} width="28" height={height} rx="5" />
        </g>;
      })}
    </svg>
    <Row name="Bubble sort" slots={step.slots} focus={step.pair} sortedFrom={step.sortedFrom} />
    <div className="dsa-line dsa-tally"><span>Slots in final position</span><strong>{step.slots.length - step.sortedFrom} of {step.slots.length}</strong></div>
  </>;
}

function remaining(probe: Probe) {
  if (probe.found) return 'done';
  const count = probe.high - probe.low + 1;
  return count === 1 ? '1 slot left' : count + ' slots left';
}

function Workshop({ lab }: { lab: Lab }) {
  const [input, edit] = useState(ordered.join(', '));
  const [target, aim] = useState('42');
  const [starter, offer] = useState(true);
  const [phase, setPhase] = useState<'fresh' | 'missed' | 'repaired' | 'verified'>('fresh');
  const [summary, report] = useState('');
  const timeline = usePlayback<RaceStep | SortStep>(lab);
  const { frame, locked, finished } = timeline;
  const values = readList(input);
  const ready = !!values && validNumber(target);
  const sorted = values && inOrder(values);
  const view = frame ?? (ready ? race(values, Number(target)).steps[0] : undefined);

  // The repair proof belongs to this exact list and target. Any edit starts a new case.
  function change(list: string, goal: string) {
    timeline.clear();
    setPhase('fresh');
    offer(false);
    edit(list);
    aim(goal);
  }
  function runRace() {
    if (!ready) return;
    offer(false);
    const result = race(values, Number(target));
    report(result.summary);
    timeline.start(result.steps, () => {
      if (result.faster) timeline.pass('race');
      if (result.missed) {
        timeline.pass('miss');
        setPhase('missed');
      } else if (phase === 'repaired' && result.found) {
        timeline.pass('recover');
        setPhase('verified');
      }
    });
  }
  function runSort() {
    if (!ready) return;
    offer(false);
    const steps = bubbleSort(values);
    timeline.start(steps, () => {
      const final = steps.at(-1)!;
      edit(final.slots.map(cell => cell.value).join(', '));
      if (phase === 'missed' && final.swaps > 0) {
        timeline.pass('sort');
        setPhase('repaired');
      }
    });
  }

  return <section className="dsa-lab" aria-labelledby="race-title">
    <div className="dsa-top">
      <h2 id="race-title">Search and sort</h2>
      <div className="dsa-switch" role="group" aria-label="Starting lists">
        <button type="button" disabled={locked} className="btn" onClick={() => change(ordered.join(', '), '42')}>Sorted example</button>
        <button type="button" disabled={locked} className="btn" onClick={() => change(unordered.join(', '), '42')}>Unsorted example</button>
      </div>
    </div>
    <div className="dsa-grid">
      <div className="dsa-edit">
        <p>Each search checks one number per step until it stops. Predict which will find the target first.</p>
        {starter && <LabLaunch labId={lab.id} onRun={runRace} />}
        <fieldset disabled={locked}>
          <legend>Choose your numbers</legend>
          <div className="dsa-inputs dsa-list">
            <label>List<input value={input} aria-describedby="race-input-tip" onChange={e => change(e.target.value, target)} /></label>
            <label>Target<input inputMode="numeric" aria-describedby="race-input-tip" value={target} onChange={e => change(input, e.target.value)} /></label>
          </div>
          <p id="race-input-tip" className="small muted">Use 2 to 7 whole numbers separated by commas. All numbers must be between 0 and 99.</p>
          <div className="dsa-buttons">
            <button type="button" className="btn btn--primary" disabled={!ready} onClick={runRace}>Race searches</button>
            <button type="button" className="btn" disabled={!ready} onClick={runSort}>Bubble sort</button>
          </div>
        </fieldset>
        {!ready && <p className="dsa-warning" role="alert">{!values ? 'Check the list. Try 4, 8, 12 without a final comma.' : 'Enter a whole target number from 0 to 99.'}</p>}
      </div>
      <Stage start={timeline.beginning}>
        {view && values && <div className="dsa-plate">
          <div className="dsa-line dsa-head">
            <strong>{view.kind === 'race' ? 'Find ' + Number(target) : 'Order the list'}</strong>
            <span>{view.kind === 'sort' ? (view.sortedFrom === 0 ? 'Sorted' : 'Smallest first') : sorted ? 'Sorted input' : 'Unsorted input'}</span>
          </div>
          {view.kind === 'sort' ? <SortView step={view} /> : <>
            <Lane name="Linear search" values={values} probe={view.linear} />
            <Lane name="Binary search" values={values} probe={view.binary} />
          </>}
        </div>}
        {view && <p role="status" aria-atomic="true" className={'dsa-note' + (!sorted && view.kind === 'race' ? ' dsa-warning' : '')}>
          {view.kind === 'sort' ? view.note : finished ? (phase === 'verified' ? 'Repair verified. ' : '') + summary :
            frame ? <>
              <span className="dsa-line"><span>Linear · {remaining(view.linear)}</span><span>Binary · {remaining(view.binary)}</span></span>
              <span className="visually-hidden">Linear search. {view.linear.note} Binary search. {view.binary.note}</span>
            </> :
            sorted ? 'Slots start at 0. Follow the pointers to see which values each search checks.' :
              'The list is out of order. Binary search can now discard the target by mistake. Run a race to see the effect.'}
        </p>}
        <Player {...timeline.controls} />
      </Stage>
      <AlgorithmGuide step={frame} />
    </div>
  </section>;
}

export default function AlgorithmsLab({ lab }: { lab: Lab }) {
  return <Studio lab={lab}><Workshop lab={lab} /></Studio>;
}
