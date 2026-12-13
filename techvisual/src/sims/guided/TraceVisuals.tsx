import type { LabVisual } from './experiments';

type View<K extends LabVisual['kind']> = Extract<LabVisual, { kind: K }>;

/** The route and tunnel are checked before the destination. Packets stop at the first failure. */
export function NetworkTrace({ tunnel, route, app, replies }: View<'network'>) {
  const toTunnel = route && tunnel;
  const tint = (ok: boolean) => ok ? 'var(--rv-cyan)' : 'var(--rv-fail)';
  return <>
    <svg viewBox="0 0 276 100" className="run-plot" aria-hidden="true" strokeLinejoin="round">
      <g fill="none" strokeWidth="2">
        <path d="M48 41H229" stroke="var(--rv-track)" strokeDasharray="3 3"/>
        <path className="run-stroke" d={toTunnel ? 'M48 41H117' : 'M48 41H82'} pathLength="1" stroke={tint(toTunnel)}/>
        {toTunnel && <path className="run-stroke run-later" d={app ? 'M159 41H229' : 'M159 41H194'} pathLength="1" stroke={tint(app)}/>}
        {!app && <path className="run-pop" d={toTunnel ? 'M188 35l12 12m0-12-12 12' : 'M76 35l12 12m0-12-12 12'} stroke={tint(false)} strokeLinecap="round"/>}
      </g>
      <g fill="var(--rv-ink)" stroke="var(--rv-cyan)" strokeWidth="1.6">
        <rect x="6" y="23" width="42" height="29" rx="4"/>
        <path d="M6 52h42l4 6H2Z"/>
        <path d="M13 31l5 5-5 5m8-1h8"/>
      </g>
      <g stroke={tint(tunnel)} strokeWidth="1.7">
        <path d="M138 14q9 7 21 9c0 17 0 32-21 44-21-12-21-27-21-44q12-2 21-9Z" fill="var(--rv-ink)"/>
        <rect x="130" y="36" width="16" height="13" rx="3" fill={tint(tunnel)} fillOpacity=".18"/>
        <path d={tunnel ? 'M133 36v-4a5 5 0 0 1 10 0v4M138 41v4' : 'M133 36v-6a5 5 0 0 1 10 0M135 40l6 6m0-6-6 6'} fill="none"/>
      </g>
      <g stroke={app ? 'var(--rv-pass)' : 'var(--rv-muted)'} strokeWidth="1.5">
        {[20,35,50].map(y => <g key={y}>
          <rect x="229" y={y} width="42" height="12" rx="3" fill="var(--rv-ink)"/>
          <path d={'M235 ' + (y+6) + 'h2m4 0h2m10 0h12'}/>
        </g>)}
      </g>
      <g textAnchor="middle">
        <text x="27" y="87">{replies === undefined ? 'Office' : 'Router'}</text>
        <text x="138" y="87">{tunnel ? 'VPN up' : 'VPN down'}</text>
        <text x="249" y="87">{app ? 'Online' : 'Blocked'}</text>
      </g>
    </svg>
    {replies !== undefined && <div className="run-replies">
      {Array.from({ length: 5 }, (_, i) => <span key={i} className="run-pop" data-state={i < replies ? 'ok' : 'bad'}>{i < replies ? '✓' : '×'}</span>)}
      {replies} of 5 replies
    </div>}
  </>;
}

export function LossTrace({ weight, next, reset }: View<'loss'>) {
  // Re-centre the graph around the true minimum. Keep the whole update in view.
  const range = Math.max(1, Math.abs(weight - 2), Math.abs(next - 2));
  const x = (w: number) => 138 + 110 * (w - 2) / range;
  const y = (w: number) => 92 - 73 * ((w - 2) / range) ** 2;
  const identical = weight === next;
  return <>
    <svg viewBox="0 0 276 119" className="run-plot" aria-hidden="true">
      <g stroke="var(--rv-track)" fill="none">
        <path d="M28 19H248M28 55H248M28 92H248M28 19V92M248 19V92"/>
        <path d="M138 19V92" strokeDasharray="3 3" stroke="var(--rv-muted)"/>
        <path d="M28 19Q138 165 248 19" strokeWidth="2.5" stroke="var(--rv-lilac)"/>
      </g>
      <text x="28" y="12">Loss</text>
      <text x="138" y="112" textAnchor="middle">Target weight 2</text>
      <circle cx={x(weight)} cy={y(weight)} r="6.5" strokeWidth="2" stroke="var(--rv-warn)" fill="var(--rv-ink)"/>
      {!identical && <line x1={x(weight)} y1={y(weight)} x2={x(next)} y2={y(next)} strokeWidth="1.8" className="run-stroke" pathLength="1" stroke="var(--rv-cyan)"/>}
      <circle className="run-pop run-later" r="4" cx={x(next)} cy={y(next)} fill="var(--rv-cyan)"/>
    </svg>
    <div className="run-endpoints"><span>Before {weight.toFixed(3)}</span><span>{reset ? 'Reset to 0' : 'After ' + next.toFixed(3)}</span></div>
  </>;
}

export function TaskSlots({ timeline }: View<'partitions'>) {
  const rows = Math.max(1, ...timeline.map(p => p.slot + 1));
  const height = rows * 25;
  const width = 20;
  return <svg viewBox={'0 0 276 ' + (height + 19)} className="run-plot" aria-hidden="true">
    {Array.from({length:13}, (_,i) => <path key={i} d={'M' + (27+i*width) + ' 0v' + height} stroke="var(--rv-track)"/>)}
    {Array.from({length:rows}, (_,i) => <text key={i} x="1" y={16+i*25}>#{i+1}</text>)}
    {timeline.map(({ slot, start, duration }, i) => <g key={i} transform={'translate(' + (28 + start*width) + ' ' + (slot*25 + 2) + ')'}>
      <rect className="run-task" data-start={start} data-duration={duration} width={duration*width-2} height="21" rx="4" fill={['var(--rv-cyan)','var(--rv-lilac)','var(--rv-pass)','var(--rv-warn)'][i]}/>
      <text x="9" y="15" textAnchor="middle" fill="var(--rv-ink)" fontSize="11" fontWeight="700">P{i+1}</text>
    </g>)}
    {[0,3,6,9,12].map(t => <text key={t} x={27+t*width} y={height+15} textAnchor="middle">{t}</text>)}
  </svg>;
}

export function ButtonTrace({ ready, checkedAt, clicked }: View<'button'>) {
  const end = 268;
  const start = 8;
  const at = (ms: number) => start + (end - start) * ms / 2000;
  return <>
    <svg viewBox="0 0 276 74" className="run-plot" aria-hidden="true">
      <text x={start} y="14">Disabled</text><text x={end} y="14" textAnchor="end">Enabled at {ready} ms</text>
      <rect x={start} y="30" width={at(ready)-start} height="9" rx="3" fill="var(--rv-muted)"/>
      <rect x={at(ready)} y="30" width={end-at(ready)} height="9" rx="3" fill="var(--rv-lilac)"/>
      <path d={'M8 34.5H' + at(checkedAt)} stroke="var(--rv-white)" strokeWidth="1.5" pathLength="1" className="run-stroke"/>
      <g transform={'translate(' + at(checkedAt) + ' 34.5)'}>
        <g className="run-pop run-later" stroke={clicked ? 'var(--rv-pass)' : 'var(--rv-fail)'} strokeWidth="2">
          <path d="M0-14V14"/><circle r="5" fill="var(--rv-ink)"/>
        </g>
      </g>
      <text x={start} y="63">0 ms</text>
      <text x={end} y="63" textAnchor="end">2,000 ms</text>
    </svg>
    <div className="run-summary" data-state={clicked ? 'ok' : 'bad'}>{clicked ? 'Clicked' : 'No click delivered'} at {checkedAt} ms</div>
  </>;
}

export function TestPyramid({ counts }: View<'pyramid'>) {
  return <svg viewBox="0 0 276 108" className="run-plot" aria-hidden="true">
    {counts.map((count, i) => {
      const half = 23 * i;
      const base = half + 21;
      const tint = ['var(--rv-warn)','var(--rv-lilac)','var(--rv-cyan)'][i];
      return <g key={i} transform={'translate(70 ' + (i*36+1) + ')'}>
        <path d={'M-' + half + ' 0h' + half*2 + 'L' + base + ' 33H-' + base + 'Z'}
          className="run-pop" fill={count ? tint : 'var(--rv-track)'}/>
        <text x="78" y="13">{count} {['browser','integration','unit'][i]}</text>
        {Array.from({length:count}, (_,j) => <rect key={j} x={78+j*11} y="20" width="8" height="8" rx="2" fill={tint}/>)}
      </g>;
    })}
  </svg>;
}
