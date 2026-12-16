import { RangeEndpoints } from '../../components/RangeEndpoints';
import { useEffect, useRef, useState } from 'react';
import type { Lab } from '../../data/labs';
import { completeLabTask } from '../../platform/progress/model';
import { useProgress, useProgressUpdate } from '../../platform/progress/store';
import { LabLaunch } from '../shared/LabLaunch';
import { LabResetControls } from '../shared/LabResetControls';
import { LabTasks } from '../shared/TerminalLab';
import {
  basis, describeGate, isMatchedPair, MAX_ERROR, MAX_GATES, measure, SHOTS, simulate, taskEvidence,
  type Circuit, type Gate, type GateName, type Observation, type Width, type Wire,
} from './circuit';
import { BlochSphere, CircuitDrawing, Readings } from './QuantumVisuals';
import './quantum.css';

const TOOLS = [
  ['H', 'Mix'], ['X', 'Flip'], ['Z', 'Sign'], ['S', 'Phase'], ['CNOT', 'Link'],
] as const;

function explain(circuit: Circuit) {
  const last = circuit.gates.at(-1);
  if (!last) return 'Each wire starts at 0. Add a gate to change the state. Read the circuit from left to right.';
  const history = circuit.gates.map(g => g.name).join(' ');
  if (circuit.width === 1) {
    if (history === 'H') return 'The Hadamard gate (H) mixes the two possibilities. Each now has a 50% chance. Predict how close the counts will be in 1,000 shots.';
    if (history === 'H H') return 'The two H gates undo each other. The contributions to 1 cancel and the contributions to 0 add up. Try placing Z between the H gates.';
    if (history === 'H Z') return 'Z turns the second amplitude negative. Its squared size stays the same. Predict what will happen when H combines the two numbers again.';
    if (history === 'H Z H') return 'The last H adds opposite numbers for 0, so they cancel. The contributions to 1 reinforce each other. This is interference.';
  }
  if (last.name === 'CNOT') {
    if (isMatchedPair(circuit)) return 'A Bell pair. The two digits always match before readout errors, even though each alone is unpredictable. Each sphere shows just one qubit, so both arrows shrink to the centre.';
    if (circuit.entangled) return 'The qubits are entangled. Look at the joint outcomes in the table. Each sphere alone leaves out the relationship between the two qubits.';
    return 'CNOT flips the other qubit only in the part of the state where its control is 1. Try H on the control first. A second identical CNOT cancels the first.';
  }
  return {
    H: 'H combines amplitudes by adding and subtracting them. Two H gates in a row on the same wire undo each other.',
    X: 'X swaps the amplitudes for 0 and 1 on this wire. Equal chances can look the same after a flip.',
    Z: 'Z reverses the sign of amplitudes where this digit is 1. Try H next to turn a relative sign into a difference in chances.',
    S: 'S gives the 1 part of this wire a quarter turn in phase. Two S gates have the same effect as Z. Phase can change how amplitudes combine.',
  }[last.name];
}

function sampleSummary(circuit: Circuit, sample: Observation) {
  const { counts, mismatches, error } = sample;
  if (isMatchedPair(circuit)) {
    const rate = error / 100;
    const expected = Math.round(SHOTS * 2 * rate * (1 - rate));
    return error
      ? `${mismatches} mismatches (01 or 10). Expect about ${expected} when exactly one digit flips. If both flip, the readings still agree.`
      : `${counts[0]} pairs read 00 and ${counts[3]} read 11. No mismatches. A matching histogram alone cannot prove entanglement. Here we can also inspect the simulated state.`;
  }
  if (circuit.width === 1) return `${counts[0]} zeros and ${counts[1]} ones. ` + (error
    ? 'Recording errors change counts without changing the ideal circuit.'
    : circuit.probabilities.includes(1) ? 'The circuit predicts a certain outcome.' : 'Equal chances allow different counts in a finite sample.');
  return `${mismatches} pairs had different digits. Read the first digit as q0 and the second as q1.`;
}

function Builder({ lab, done }: { lab: Lab; done: readonly string[] }) {
  const update = useProgressUpdate();
  const [width, setWidth] = useState<Width>(1);
  const [wire, setWire] = useState<Wire>(0);
  const [gates, setGates] = useState<Gate[]>([]);
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [error, setError] = useState(0);
  const [sample, setSample] = useState<Observation | null>(null);
  const measureControl = useRef<HTMLButtonElement>(null);
  const gateHeading = useRef<HTMLHeadingElement>(null);
  const circuit = simulate(width, gates.slice(0, position));
  const atEnd = position === gates.length;
  const full = gates.length >= MAX_GATES;
  const stepName = position ? describeGate(gates[position - 1]!) : 'Start';
  const nextTask = lab.tasks.find(t => !done.includes(t.id));

  useEffect(() => {
    if (!playing || atEnd) return;
    const timer = window.setTimeout(() => {
      setPosition(position + 1);
      if (position + 1 === gates.length) setPlaying(false);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [playing, position, gates.length, atEnd]);

  function seek(step: number) {
    setPlaying(false);
    setSample(null);
    setPosition(step);
  }

  function edit(next: Gate[]) {
    setGates(next);
    seek(next.length);
  }

  function changeWidth(size: Width) {
    if (width === size) return;
    setWidth(size);
    setWire(0);
    setError(0);
    edit([]);
  }

  function add(name: GateName) {
    if (full || !atEnd || playing) return;
    edit([...gates, { name, wire }]);
  }

  function run() {
    const reading = measure(circuit, error, sample ? sample.seed + 1 : 42);
    setSample(reading);
    const task = taskEvidence(circuit, reading, done.includes('entangle'));
    if (task && !done.includes(task)) {
      const ids = lab.tasks.map(t => t.id);
      update(p => completeLabTask(p, lab.id, task, ids, new Date()));
    }
  }

  return <section aria-labelledby="qc-heading" className="qc-workbench">
    <div className="qc-bar">
      <h2 id="qc-heading">Circuit builder</h2>
      <div role="group" aria-label="Start a new circuit" className="qc-switch">
        {([1, 2] as const).map(n => <button type="button" key={n} aria-pressed={width === n} onClick={() => changeWidth(n)}>{n} qubit{n === 2 ? 's' : ''}</button>)}
      </div>
    </div>
    <p className="qc-tip">Switching the number of qubits starts a fresh circuit. Completed tasks stay saved.</p>
    {width === 1 && !gates.length && <LabLaunch labId={lab.id} onRun={line => {
      if (line === 'H q0') {
        add('H');
        measureControl.current?.focus();
      }
    }} />}
    <div className="qc-console">
      <div className="qc-design">
        <div className="qc-bar">
          <h3 ref={gateHeading} tabIndex={-1}>Add a gate</h3>
          {width === 2 && <div role="group" aria-label="Select the wire to change or control" className="qc-switch">
            {([0, 1] as const).map(i => <button key={i} type="button" aria-pressed={wire === i} onClick={() => setWire(i)}>q{i}</button>)}
          </div>}
        </div>
        <div className="qc-tools" role="group" aria-label={'Gates for q' + wire}>
          {TOOLS.map(([name, meaning]) => {
            const needsTwo = name === 'CNOT' && width === 1;
            const label = needsTwo ? 'CNOT needs two qubits' : 'Add ' + describeGate({ name, wire });
            return <button key={name} type="button" disabled={needsTwo || full || !atEnd || playing}
              data-gate={name} title={label} onClick={() => add(name)}>
              <strong>{name}</strong> <span>{meaning}</span>
            </button>;
          })}
        </div>
        <p className="qc-tip">{!atEnd ? 'Return to the last step to add gates or measure.' : full ? 'Eight gates placed. Undo one to try another.' : width === 1 ? 'CNOT needs two qubits. H, X, Z and S work on one.' : `q${wire} is selected. CNOT uses it to control q${1 - wire}. The left digit is q0.`}</p>
        <div className="qc-wireboard">
          <div className="qc-bar"><span>Step {position} of {gates.length}</span><b>{stepName}</b></div>
          <CircuitDrawing width={width} gates={gates} position={position}/>
          <div className="qc-quick" aria-hidden="true">
            {circuit.probabilities.map((chance, i) => <span key={i}>{basis(i, width)} <b>{Number((chance * 100).toFixed(2))}%</b></span>)}
          </div>
        </div>
        <div className="qc-timeline">
          <button type="button" disabled={!position} onClick={() => seek(position - 1)} aria-label="Previous gate">←</button>
          <button type="button" disabled={!gates.length} onClick={() => {
            if (!playing && atEnd) seek(0);
            setPlaying(!playing);
          }}>{playing ? 'Pause' : atEnd ? 'Replay' : 'Play'}</button>
          <button type="button" disabled={atEnd} onClick={() => seek(position + 1)} aria-label="Next gate">→</button>
          <button type="button" disabled={!gates.length} onClick={() => edit(gates.slice(0, -1))}>Undo last</button>
          <button type="button" disabled={!gates.length} onClick={() => edit([])}>Clear gates</button>
        </div>
        <p className="qc-explanation" role="status" aria-atomic="true"><strong>{stepName}. </strong>{explain(circuit)}</p>
      </div>
      <div className="qc-state">
        <div className="qc-bar">
          <h3>Ideal state</h3>
          <button type="button" onClick={() => setRotation((rotation + 1) % 4)} title="Rotate sphere view">Rotate view <span aria-hidden="true">↻</span></button>
        </div>
        <div className="qc-spheres">
          {circuit.vectors.map((vector, i) => <div key={i}>
            <BlochSphere vector={vector} wire={i} angle={Math.PI / 5 + rotation * Math.PI / 2}/>
            <span>q{i}</span>
          </div>)}
        </div>
        <p className="qc-caption" data-testid="quantum-state">{circuit.entangled ? 'Entangled pair · each qubit alone is mixed' : width === 2 ? 'Separate states · one sphere per qubit' : 'Bloch sphere · up means 0, down means 1'}</p>
        <Readings circuit={circuit} sample={sample}/>
      </div>
    </div>
    <div className="qc-measurement">
      <div className="qc-bar"><h3>Measure the circuit</h3><span className="qc-muted">1 shot = 1 fresh run</span></div>
      <div className="qc-sample-controls">
        <label>
          <span>Readout error per digit <b>{error}%</b></span>
          <input type="range" min="0" max={MAX_ERROR} step="5" value={error} aria-label="Readout error per digit" aria-valuetext={error + '%'}
            onChange={e => { setError(e.currentTarget.valueAsNumber); setSample(null); }}/>
          <RangeEndpoints min="0%" max={MAX_ERROR + '%'} />
        </label>
        <button ref={measureControl} type="button" className="btn btn--primary" disabled={!atEnd || playing} onClick={run}>Measure 1,000 shots</button>
      </div>
      <div className="qc-outcome" role="status" aria-atomic="true" data-testid="quantum-evidence">
        {sample ? <>
          <strong>1,000 shots · seed {sample.seed}</strong>
          <p>{sampleSummary(circuit, sample)}</p>
        </> : <p>What do you expect? The bars show the ideal chances. Readout error is the chance of recording each digit incorrectly.</p>}
      </div>
      <p className="qc-next" role="status">{done.length} of {lab.tasks.length} tasks complete. {nextTask?.detail ?? 'Try reversing the control or adding another H. Can you predict the new results?'}</p>
      <button type="button" className="btn btn--quiet qc-back" onClick={() => gateHeading.current?.focus()}>Back to gates ↑</button>
    </div>
  </section>;
}

export default function QuantumLab({ lab }: { lab: Lab }) {
  const done = useProgress().labs[lab.id]?.tasks ?? [];
  const [generation, reset] = useState(0);
  return <div className="quantum-lab" data-testid="quantum-circuits-lab">
    <Builder key={generation} lab={lab} done={done}/>
    <details className="qc-help">
      <summary>How to read the circuit, spheres and counts</summary>
      <p>Each line is a qubit, starting at 0. In a two-digit result, q0 is on the left. The dot on a CNOT gate marks the control and the circled plus marks the qubit it can flip.</p>
      <p>An amplitude is a number that can reinforce or cancel another number, like a wave. Its squared size gives the chance of that result. The symbol i marks an imaginary component. For example, the squared size of 0.5 + 0.5i is 0.25 + 0.25, or 50%.</p>
      <p>Each Bloch sphere shows one qubit. A point halfway between the poles gives equal chances of 0 and 1. The horizontal direction tracks relative phase, which affects later gates. A point at the centre means this qubit by itself is completely mixed. Rotate the view to inspect the axes without changing the circuit.</p>
      <p>This browser calculates an ideal state with at most eight gates and rounds the numbers for display. A real device cannot reveal the full state in a single shot. Each simulated shot prepares a fresh copy and reads both wires together when two are present.</p>
      <p>Only recording errors are simulated. The gates themselves are perfect here. The first sample uses seed 42, a starting number for repeatable random draws. Measure again for a new seed. Editing the circuit or error setting restores the first seed.</p>
      <a href="https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information" rel="noopener noreferrer" target="_blank">IBM Quantum Learning · Basics of quantum information</a>
    </details>
    <div className="lab__controls qc-reset">
      <LabResetControls labId={lab.id} label="Reset the simulation" onReset={() => reset(g => g + 1)} hasProgress={done.length > 0}/>
    </div>
    <LabTasks lab={lab} done={done} />
  </div>;
}
