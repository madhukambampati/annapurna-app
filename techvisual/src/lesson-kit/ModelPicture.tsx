import { useId } from 'react';
import type { ModelVisual } from './model';
import type { TextFn } from './text';
import './model-picture.css';

function Connections({ visual }: { visual: Extract<ModelVisual, { kind: 'map' }> }) {
  const id = useId();
  const { points, links, directed, height } = visual;
  return <svg viewBox={`0 0 300 ${height}`} role="img" aria-label={points.map((p, i) => {
    const next = links.flatMap(({ from, to }) => from === i ? [points[to]!.label]
      : !directed && to === i ? [points[from]!.label] : []);
    return [p.label, p.state, next.length > 0 && (directed ? 'leads to ' : 'connected to ') + next.join(', ')].filter(Boolean).join(' ');
  }).join('. ')}>
    <defs>
      <marker id={id} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto" markerUnits="userSpaceOnUse">
        <path d="M0 0 6 3 0 6Z" fill="#e6f3ff"/>
      </marker>
    </defs>
    {links.map(({ from, to, active }) => {
      const a = points[from]!, b = points[to]!;
      const angle = Math.atan2(b.y - a.y, b.x - a.x);
      const reverse = directed && links.some(edge => edge.from === to && edge.to === from);
      const offset = reverse ? 5 : 0;
      return <line key={from + '-' + to} x1={a.x + 14} y1={a.y + offset}
        x2={a.x + Math.hypot(b.x - a.x, b.y - a.y) - 16} y2={a.y + offset}
        transform={`rotate(${angle * 180 / Math.PI} ${a.x} ${a.y})`}
        markerEnd={directed ? `url(#${id})` : undefined} stroke={active ? '#6df7db' : '#a7b2df'}
        strokeWidth={active ? 3 : 1.5} strokeDasharray={active ? undefined : '4 3'}/>;
    })}
    {points.map(({ x, y, label, state }, index) => <g key={index} transform={`translate(${x},${y})`}>
      <circle r="13" fill={state === 'invalid' ? '#9d2b42' : state ? '#185961' : '#253153'}
        stroke={state === 'invalid' ? '#ff9f96' : state ? '#6df7db' : '#9da9de'} strokeWidth="1.5"/>
      {state === 'match' && <circle r="10" fill="none" stroke="white"/>}
      <text textAnchor="middle" y="4" fill="white" fontSize="12" fontWeight="700">{label}</text>
      {state === 'invalid' && <text textAnchor="middle" x="15" y="-8" fontWeight="700" fill="#ffafa5">!</text>}
    </g>)}
  </svg>;
}

export function ModelPicture({ visual, text }: { visual: ModelVisual; text: TextFn }) {
  const label = (s: string) => s.startsWith('@') ? text(s.slice(1)) : s;
  return <div className="model-picture" data-kind={visual.kind}>
    {visual.kind === 'map' && <Connections visual={visual} />}
    {visual.kind === 'distribution' && <div className="picture-caption">{visual.caption ? label(visual.caption) : 'Probability · chance out of 100'}</div>}
    {visual.kind === 'distribution' && visual.bars.map((bar, i) =>
      <div className="picture-probability" key={i}>
        <span>{label(bar.label)}</span>
        <span className="picture-rail" aria-hidden="true"><span style={{ width: bar.percent + '%' }}/></span>
        <strong>{Number(bar.percent.toFixed(3))}%</strong>
      </div>)}
    {visual.kind === 'slots' && visual.frames.map((frame, i) =>
      <div className="picture-frame" key={i}>
        <span>{label(frame.label)}</span>
        <div>{frame.values.map((n, j) => <span key={j} data-selected={frame.selected?.includes(j)}>
          {label(String(n))}
        </span>)}</div>
      </div>)}
  </div>;
}
