import type { NodeKind } from '../types';

// Layered SVG glyphs share the surrounding node's state palette. Their edges
// stay crisp under zoom, without downloading icon fonts or raster textures.
const ink = '#0b1834';
const dark = 'var(--d-shade)';
const mid = 'var(--d-face)';
const light = 'var(--d-light)';
const edge = 'var(--d-edge)';
const line = { fill: 'none', stroke: light, strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

function Cube() {
  return (
    <g stroke={ink} strokeWidth=".5" strokeLinejoin="round">
      <path fill={mid} d="m2 7 10 5v11L2 18Z"/>
      <path fill={dark} d="m22 7-10 5v11l10-5Z"/>
      <path fill={light} d="M2 7 12 2l10 5-10 5Z"/>
    </g>
  );
}

function Server() {
  return (
    <g stroke={ink} strokeWidth=".6" strokeLinejoin="round">
      <path d="M1 5 7 1h16l-6 4Z" fill={light}/>
      <path d="M17 5 23 1v6l-6 4Z" fill={dark}/>
      <rect x="1" y="5" width="16" height="6" rx="1.2" fill={mid}/>
      <circle cx="4" cy="8" r="1.1" fill={edge} stroke="none"/>
      <path d="M8 8h6" strokeWidth="1.5" strokeLinecap="round"/>
    </g>
  );
}

export function NodeIcon({ kind }: { kind: NodeKind }) {
  switch (kind) {
    case 'person':
      return <>
        <path d="M3 21c0-5 4-8 9-8s9 3 9 8a30 20 0 0 1-18 0" fill={dark}/>
        <path d="M3 21c0-5 4-8 9-8 2 4 2 8-1 9Z" fill={mid}/>
        <circle cx="12" cy="6.8" r="5" fill={light}/>
        <path d="m9 13 3 4 3-4" fill={edge}/>
      </>;
    case 'book':
      return <>
        <path d="M1 6h22v15H1z" fill={dark}/>
        <path d="M12 6Q7 3 2 4v14q5-1 10 2Z" fill={light}/>
        <path d="M12 6q5-3 10-2v14q-5-1-10 2Z" fill={mid}/>
        <path d="m4 8 5 .7M4 11l5 .7M4 14l3 .5M17 3v8l2-2 1 1V3" stroke={dark} fill={dark}/>
      </>;
    case 'checklist':
      return <>
        <rect x="4" y="3" width="16" height="20" rx="2" fill={mid}/>
        <rect x="6" y="5" width="12" height="16" rx=".6" fill={light}/>
        <rect x="9" y="1" width="6" height="5" rx="1" fill={dark}/>
        <path {...line} d="m8 10 1 1 2-2m-3 7 1 1 2-2m2-5h3m-3 6h3" stroke={ink}/>
      </>;
    case 'letter':
      return <>
        <rect x="1" y="5" width="22" height="15" rx="1.5" fill={dark}/>
        <path d="M1 19 10 11h4l9 8-1 1H2Z" fill={mid}/>
        <path d="M1 6 12 15 23 6l-1-1H2Z" fill={light}/>
      </>;
    case 'box':
      return <>
        <Cube/>
        <path d="m6 5 10 5v4l2-1V9L8 4Z" fill={ink} opacity=".7"/>
      </>;
    case 'client':
      return <>
        <rect x="2.2" y="3.2" width="19.6" height="14.8" rx="2" fill={dark} stroke={light}/>
        <path d="M4 5h16v11H4z" fill={ink}/>
        <path d="M2 18h20l2 3H0Z" fill={light}/>
        <path {...line} d="m9 8-3 2.5L9 13m6-5 3 2.5-3 2.5m-4 1 2-7" stroke={mid}/>
        <path d="M9 19h6" stroke={dark}/>
      </>;
    case 'server':
      return <>
        <g transform="translate(0 11)"><Server/></g>
        <g transform="translate(0 6)"><Server/></g>
        <g transform="translate(0 1)"><Server/></g>
      </>;
    case 'database':
      return <>
        {[14,9,4].map(y => <g key={y} transform={`translate(0 ${y})`}>
          <path d="M3 0v5a9 3.5 0 0 0 18 0V0Z" fill={mid} stroke={ink} strokeWidth=".8"/>
          <path d="M13 0v8q7 0 7.5-3V0" fill={dark}/>
          <path d="M6 4v1" stroke={edge} strokeWidth="1.4" strokeLinecap="round"/>
        </g>)}
        <ellipse cx="12" cy="4.5" rx="9" ry="3.5" fill={light}/>
      </>;
    case 'loadBalancer':
      return <>
        <path {...line} d="M12 6v12M4 18v-6h16v6"/>
        <rect x="7" y="1.5" width="10" height="6" rx="2" fill={mid}/>
        {[4,12,20].map(x => <circle key={x} cx={x} cy="19" r="3" fill={light}/>)}
      </>;
    case 'dns':
      return <>
        <circle cx="12" cy="12" r="10" fill={dark} stroke={light} strokeWidth="1.2"/>
        <ellipse cx="12" cy="12" rx="5" ry="10" fill={mid} fillOpacity=".45" stroke={light}/>
        <path d="M3 8q9-3 18 0M3 16q9 3 18 0M12 2v20M2 12h20" stroke={light} fill="none"/>
      </>;
    case 'cache':
      return <>
        <path d="m14 1-12 13h8L9 23l13-14h-9Z" fill={light}/>
        <path d="M9 23 16 12H5l-3 2h8Z" fill={mid}/>
      </>;
    case 'image':
    case 'registry':
      return <>
        {[dark,mid,light].map((color, i) => <path key={i} transform={`translate(0 ${10-5*i})`} d="m1 7 11-5 11 5-11 5Z" fill={color} stroke={ink} strokeWidth=".6"/>)}
        {kind === 'registry' && <path d="m9 6 3 3 4-4" {...line} stroke={ink}/>}
      </>;
    case 'container':
      return <>
        <Cube/>
        <path d="M5 11v6m3-4.5v6m8-6v6m3-7.5v6" stroke={ink} strokeWidth="1.5"/>
      </>;
    case 'cluster':
      return <>
        {[[6,0],[0,10],[12,10]].map(([x,y]) => <g key={x} transform={`translate(${x} ${y}) scale(.52)`}><Cube/></g>)}
      </>;
    case 'pod':
      return <>
        <path d="M12 1 22 6.5v11L12 23 2 17.5v-11Z" stroke={light} fill={ink}/>
        <g transform="translate(5 5) scale(.58)"><Cube/></g>
      </>;
    case 'api':
      return <>
        <rect x="1" y="3" width="22" height="18" rx="3" fill={dark} stroke={mid}/>
        <path {...line} d="M8 9 5 12l3 3m8-6 3 3-3 3m-5 2 2-10" stroke={edge}/>
      </>;
    case 'test':
      return <>
        <path {...line} d="M8 2h8m-6 0v7L3 21q9 2 18 0L14 9V2" fill={dark}/>
        <path d="M8 14q4 3 8 0l3 6H5Z" fill={mid}/>
        <circle cx="12" cy="12" r="1.2" fill={light}/>
      </>;
    case 'file':
      return <>
        <path d="M4 2h10l6 6v14H4Z" fill={mid}/>
        <path d="M14 2v6h6" fill={light}/>
        <path d="M7 11h10m-10 3h10M7 17h6" stroke={ink} strokeWidth="1.3"/>
      </>;
    case 'class':
      return <>
        <rect x="2" y="3" width="20" height="18" rx="2" fill={dark} stroke={light}/>
        <path d="M2 4h20v5H2z" fill={mid}/>
        <path {...line} d="M6 13h12M6 17h7"/>
      </>;
    case 'object':
      return <>
        <Cube/>
        <path d="m5 12 4 2m-4 1 4 2" stroke={ink} strokeWidth="1.4"/>
      </>;
    case 'function':
      return <path {...line} strokeWidth="2.2" d="M15 4h-2q-2 0-3 3L8 17q-.5 3-4 3M5 10h10m-1 4 5 6m-5 0 5-6"/>;
    case 'slot':
      return <>
        <rect x="2" y="5" width="20" height="14" rx="2" fill={dark} stroke={light}/>
        <path d="M8 5v14M16 5v14" stroke={light}/>
        <path d="M10 7h4v10h-4Z" fill={mid}/>
      </>;
    case 'model':
      return <>
        <path {...line} d="M9 1v22M15 1v22M1 9h22M1 15h22"/>
        <rect x="4" y="4" width="16" height="16" rx="3" fill={dark} stroke={mid}/>
        <path d="M12 6q1 5 6 6-5 1-6 6-1-5-6-6 5-1 6-6" fill={edge}/>
      </>;
    case 'tool':
      return <path d="M13 3a6 6 0 0 0-2 7L2 19l3 3 9-9a6 6 0 0 0 7-8l-4 4-3-3 4-4a6 6 0 0 0-5 1" stroke={light} fill={mid}/>;
    case 'generic':
      return <Cube/>;
  }
}
