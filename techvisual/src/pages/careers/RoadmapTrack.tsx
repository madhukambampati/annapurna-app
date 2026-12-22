import { useId, useState } from 'react';
import { duration } from '../../data/journey';
import './roadmap-track.css';

type Stop = { id: string; title: string; minutes: number; done: boolean };
type Point = { x: number; y: number };
const width = 540;
const rowsFor = (count: number) => Math.ceil(count / 6);

// The controls and projected artwork share one coordinate system. Keep a
// complete touch target on each side of the route, including on small phones.
// A longer route turns back on itself, so its numbers still read in order.
function position(i: number, count: number): Point {
  const rows = rowsFor(count);
  if (rows > 1) {
    const perRow = Math.ceil(count / rows);
    const row = Math.floor(i / perRow);
    const along = (i % perRow) / (perRow - 1);
    return { x: 54 + (row % 2 ? 1 - along : along) * 432, y: 92 + row * 104 + (i % perRow % 2 === 0 ? 10 : -14) };
  }
  const t = count === 1 ? 0.5 : i / (count - 1);
  return { x: 54 + t * 432, y: 150 - t * 62 + (i % 2 === 0 ? 18 : -26) };
}

function bridge(from: Point, to: Point) {
  if (Math.abs(from.x - to.x) < 1) return `M${from.x} ${from.y} V${to.y}`;
  const mid = (from.x + to.x) / 2;
  return `M${from.x} ${from.y} C${mid} ${from.y} ${mid} ${to.y} ${to.x} ${to.y}`;
}

/** Each platform is a button. Its beacon follows the first unchecked task. */
export function RoadmapTrack({ steps, onVisit }: { steps: readonly Stop[]; onVisit: (id: string) => void }) {
  const unique = useId();
  const [peek, setPeek] = useState<number>();
  const preview = peek === undefined ? undefined : steps[peek];
  const points = steps.map((_, i) => position(i, steps.length));
  const height = rowsFor(steps.length) > 1 ? 38 + rowsFor(steps.length) * 104 : 224;
  const current = steps.findIndex(s => !s.done);
  const state = (i: number) => steps[i]?.done ? 'done' : i === current ? 'current' : 'ahead';

  return (
    <div className="roadmap-track">
      <div className="roadmap-track__canvas" style={{ aspectRatio: `${width} / ${height}` }}>
        <svg viewBox={`0 0 ${width} ${height}`} fill="none" aria-hidden="true" className="roadmap-track__world">
          <defs>
            <pattern id={unique + 'grid'} width="58" height="29" patternUnits="userSpaceOnUse">
              <path d="M0 0 58 29M0 29 58 0" stroke="#8fd7e9" strokeOpacity=".18" strokeWidth=".8"/>
              <circle cx="29" cy="14.5" r="1.3" fill="#6ad5ee" fillOpacity=".5"/>
            </pattern>
            <radialGradient id={unique + 'fade'}><stop offset=".48" stopColor="white"/><stop offset="1" stopColor="white" stopOpacity="0"/></radialGradient>
            <mask id={unique + 'field'}><ellipse cx="270" cy={height * 0.6} rx="329" ry={height * 0.52} fill={`url(#${unique}fade)`}/></mask>
            <linearGradient id={unique + 'side'}>
              <stop stopColor="#287d95"/><stop offset=".5" stopColor="#0b3446"/>
              <stop offset=".5" stopColor="#12577b"/><stop offset="1" stopColor="#102945"/>
            </linearGradient>
            <linearGradient id={unique + 'beam'} x1="0" x2="0" y1="0" y2="1">
              <stop stopColor="#ffd578" stopOpacity="0"/><stop offset="1" stopColor="#ffd578" stopOpacity=".42"/>
            </linearGradient>
            <path id={unique + 'deck'} d="M-35 0 0-18 35 0 0 18Z"/>
          </defs>
          <g mask={`url(#${unique}field)`}>
            <rect width={width} height={height} fill={`url(#${unique}grid)`}/>
            <g stroke="#66cddc" strokeOpacity=".42" strokeLinejoin="round" strokeWidth="1.2">
              <path d="m-9 110 145-73 87 44 59-29 89 44 171-86M-20 115l156-78m-134 84L136 54l52 26"/>
              <path d="m217 224 74-37 29 15 115-58 67 34 46-23m-236 59 123-61 67 33 43-22"/>
              <path d="M33 204 147 147l53 27 26-13M18 88l60 30m150-12 21 11 106-53"/>
            </g>
            {[[188,80],[78,118],[249,117],[320,202],[355,64],[435,153],[226,161]].map(([x,y],i) =>
              <circle key={i} cx={x} cy={y} r="2.5" fill="#6bd7ec" />)}
          </g>
          {points.slice(1).map((point, i) => {
            const d = bridge(points[i]!, point);
            // A skipped-ahead check must not illuminate unfinished earlier links.
            const reached = current === -1 || i < current;
            return (
              <g key={steps[i]!.id} transform="translate(0 15)" className="roadmap-track__bridge" data-reached={reached}>
                <path d={d} stroke="currentColor" strokeOpacity=".14" strokeWidth="11" />
                <path d={d} stroke="currentColor" strokeWidth="2.5" strokeDasharray={reached ? undefined : '5 5'} />
                {reached && <path d={d} stroke="white" strokeWidth="3" pathLength="1" className="roadmap-track__signal"/>}
              </g>
            );
          })}
          {points.map(({ x, y }, i) => (
            <g key={steps[i]!.id} transform={`translate(${x} ${y})`} data-state={state(i)}
              className="roadmap-track__dock" data-preview={peek === i}>
              <ellipse cx="0" cy="24" rx="42" ry="18" fill="currentColor" fillOpacity=".14"/>
              <path d="M-35 8 0 26 35 8v13L0 39l-35-18Z" fill={`url(#${unique}side)`} stroke="currentColor" strokeOpacity=".5"/>
              <path d="M-35 15 0 33 35 15" stroke="currentColor" strokeWidth="2" />
              <use href={`#${unique}deck`} y="8" fill="#102945" stroke="currentColor" strokeWidth="1.5"/>
              <use href={`#${unique}deck`} y="8" fill="currentColor" fillOpacity=".24"/>
              {i === current && <>
                <path d="M-23 4H23L35-72H-35Z" fill={`url(#${unique}beam)`}/>
                <ellipse rx="31" ry="15" cy="5" stroke="currentColor" strokeOpacity=".7" className="roadmap-track__ripple"/>
              </>}
              {i === points.length - 1 && <g transform={rowsFor(steps.length) > 1 ? 'translate(0 -6) scale(.62)' : undefined} stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
                <path d="M0-9V-53"/>
                <path d="M0-53q8-4 15 0t13-1v14q-7 5-14 1t-14 0Z" fill="currentColor" fillOpacity=".7"/>
              </g>}
            </g>
          ))}
        </svg>
        <ol className="milestone-map" aria-label="Roadmap milestones" data-testid="milestone-map">
          {steps.map((step, i) => {
            const point = points[i]!;
            const status = step.done ? 'Complete' : i === current ? 'You are here' : 'Later';
            return (
              <li key={step.id} style={{ left: `${100 * point.x / width}%`, top: `${100 * point.y / height}%` }}>
                <button type="button" data-state={state(i)}
                  aria-label={`Step ${i + 1}. ${step.title}. ${status} · ${duration(step.minutes)} guided`}
                  aria-current={i === current ? 'step' : undefined} aria-controls={`milestone-${step.id}`}
                  onMouseEnter={() => setPeek(i)} onMouseLeave={() => setPeek(undefined)}
                  onFocus={() => setPeek(i)} onBlur={() => setPeek(undefined)}
                  onClick={() => onVisit(step.id)}>
                  <span aria-hidden="true">{step.done ? '✓' : i + 1}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="roadmap-track__caption" aria-hidden="true">
        {preview ? <>{preview.title} · {duration(preview.minutes)} guided</> : 'Select a step to open its tasks'}
      </div>
    </div>
  );
}
