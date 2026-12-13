import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Lab } from '../../data/labs';
import { useProgress } from '../../platform/progress/store';
import { LabResetControls } from '../shared/LabResetControls';
import { LabTasks } from '../shared/TerminalLab';
import type { usePlayback } from './usePlayback';
import type { Slots } from './structures';
import './studio.css';

export function Studio({ lab, children }: { lab: Lab; children: ReactNode }) {
  const [generation, reset] = useState(0);
  const completed = useProgress().labs[lab.id]?.tasks ?? [];
  return <div className="dsa" data-testid={lab.id + '-lab'}>
    <div key={generation}>{children}</div>
    <div className="lab__controls">
      <LabResetControls labId={lab.id} label="Reset example" hasProgress={completed.length > 0} onReset={() => reset(generation + 1)} />
    </div>
    <LabTasks lab={lab} done={completed} />
  </div>;
}

/** Place the result and player in reach when a new trace starts. Rewinding keeps focus. */
export function Stage({ start, children }: { start: unknown; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!start) return;
    ref.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView({ block: 'nearest' });
  }, [start]);
  return <div className="dsa-show" ref={ref} tabIndex={-1}>{children}</div>;
}

type Controls = ReturnType<typeof usePlayback>['controls'];

export function Player({ position, last, playing, seek, delay, setDelay }: Controls) {
  if (!last) return null;
  const end = position === last;
  return <div className="dsa-player" role="group" aria-label="Step controls">
    <div className="dsa-line">
      <span>Step {position} of {last}</span>
      <progress max={last} value={position} aria-label="Step progress" />
      <select aria-label="Playback speed" value={delay} onChange={e => setDelay(Number(e.target.value))}>
        <option value="2250">Slow</option><option value="1250">Normal</option><option value="620">Fast</option>
      </select>
    </div>
    <div className="dsa-buttons">
      <button type="button" className="btn" disabled={!position} onClick={() => seek(position - 1)}>Back</button>
      <button type="button" className="btn btn--primary" onClick={() => seek(end ? 0 : position, !playing)}>
        <svg viewBox="0 0 18 18" aria-hidden="true"><path d={playing ? 'M6 3V15 M12 3V15' : 'M5 3L14 9L5 15Z'} /></svg>
        {end ? 'Replay' : playing ? 'Pause' : 'Play'}
      </button>
      <button type="button" className="btn" disabled={end} onClick={() => seek(position + 1)}>Next</button>
      <button type="button" className="btn" disabled={end} onClick={() => seek(last)}>Finish</button>
    </div>
  </div>;
}

export function Outline({ name, lines, line }: { name: string; lines: string[]; line?: number }) {
  return <div className="dsa-outline">
    <h3>{name}</h3>
    <ol>{lines.map((text, n) => <li key={text} aria-current={line === n ? 'step' : undefined}>
      <span aria-hidden="true">{line === n ? '›' : n + 1}</span><code>{text}</code>
    </li>)}</ol>
  </div>;
}

type RowProps = {
  name: string; slots: Slots; count?: number; focus?: number[]; from?: number; to?: number;
  sortedFrom?: number; matched?: boolean;
};

/** Fixed coordinates for slots, moving groups keyed by item identity. */
export function Row({ name, slots, count = slots.length, focus = [], from = 0, to = count - 1, sortedFrom = count, matched }: RowProps) {
  const indices = Array.from({ length: count }, (_, i) => i);
  const x = (i: number) => 165 + (i - (count - 1) / 2) * 47;
  const info = indices.map(i => 'slot ' + i + ' holds ' + (slots[i]?.value ?? 'no value')).join(', ');
  return <svg viewBox="0 0 330 79" role="img" aria-label={name + '. ' + info} className="dsa-row">
    {indices.map(i => <g key={i} transform={`translate(${x(i)} 34)`}>
      <rect x="-20" y="-20" width="40" height="40" rx="8" fill="#0c1431" stroke="#8497c6" strokeDasharray="3 3" />
      {!slots[i] && <text y="5" className="dsa-num">–</text>}
      <text y="37" className="dsa-index">{i}</text>
      {focus.includes(i) && <path d="M-5 -32H5L0 -25Z" fill={matched ? '#70f9bc' : '#ffdb94'} />}
    </g>)}
    {slots.map((cell, i) => {
      if (!cell) return null;
      const selected = focus.includes(i);
      const tone = (selected && matched) || i >= sortedFrom ? 'done' : selected ? 'active' : i < from || i > to ? 'out' : 'ready';
      return <g key={cell.id} transform={`translate(${x(i)} 34)`} className="dsa-value" data-tone={tone}>
        <rect x="-20" y="-20" width="40" height="40" rx="8" />
        <text y="6">{cell.value}</text>
      </g>;
    })}
  </svg>;
}
