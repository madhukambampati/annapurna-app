import './guided-scene.css';

type ObjectKind = 'browser' | 'database' | 'chart' | 'network' | 'shield' | 'phone' | 'model' | 'test' | 'server' | 'alert' | 'identity';
type Scene = [ObjectKind, ObjectKind];
const examples: Record<string, Scene> = {
  'private-network': ['network','shield'],
  'vpn-monitor': ['network','server'],
  'aws-s3-access': ['shield','database'],
  'azure-blob-access': ['identity','database'],
  'role-review': ['identity','shield'],
  'api-roles': ['browser','shield'],
  'prompt-contract': ['model','shield'],
  'managed-recovery': ['database','server'],
  'request-dashboard': ['server','chart'],
  'blameless-review': ['alert','chart'],
  'gradient-loop': ['model','chart'],
  'etl-reconciliation': ['database','test'],
  'pipeline-replay': ['server','database'],
  'service-boundaries': ['server','server'],
  'spark': ['database','server'],
  'power-bi': ['database','chart'],
  'sales-analysis': ['database','chart'],
  'mobile-release': ['phone','test'],
  'parallel-runs': ['test','test'],
  'test-pyramid': ['test','browser'],
  'jenkins': ['server','test'],
  'cypress': ['browser','test'],
  'selenium': ['test','browser'],
};

function ObjectArt({ kind }: { kind: ObjectKind }) {
  const colour = 'url(#work-face)';
  const top = 'url(#work-top)';
  const bright = '#6afaff';
  switch (kind) {
    case 'database':
      return <>{[0,-23,-46].map(y => <g key={y} transform={'translate(0 ' + y + ')'}>
        <path d="M-38-25v20a38 15 0 0 0 76 0v-20Z" fill={colour}/>
        <ellipse cy="-25" rx="38" ry="15" fill={top}/>
        <path d="M-24 0l13 3" stroke={bright} strokeWidth="4"/>
        <circle cx="22" cy="0" r="2" fill={bright}/>
      </g>)}</>;
    case 'server':
      return <>{[0,-22,-44].map(y => <g key={y} transform={'translate(0 ' + y + ')'}>
        <path d="M-45-22 0-43 45-22 0-1Z" fill={top}/>
        <path d="M-45-22V-6L0 15 45-6V-22L0-1Z" fill={colour}/>
        <path d="M0-1V15M-36-9l15 7" stroke={bright} strokeWidth="2"/>
        <circle cx="29" cy="-6" r="2.6" fill={bright}/>
        <circle cx="20" cy="-2" r="2.6" fill="#ffca65"/>
      </g>)}</>;
    case 'chart':
      return <>{[42,78,55].map((height, i) => <g key={i} transform={'translate(' + (i*27-27) + ' ' + (8-i*10) + ')'}>
        <path d={'M-12 0V-' + height + 'l12 -6 12 6v' + height + 'l-12 6Z'} fill={colour}/>
        <path d={'M0 6V-' + (height-6) + 'l12 -6 -12 -6 -12 6 12 6'} stroke={bright} fill={top}/>
      </g>)}</>;
    case 'shield':
      return <g transform="skewY(-12)">
        <path d="M0-91Q-16-79-38-79C-38-20-23-12 0 3C23-12 38-20 38-79Q16-79 0-91Z" fill={colour}/>
        <path d="M0-84Q-15-74-32-74C-32-25-20-19 0-4C20-19 32-25 32-74Q15-74 0-84Z" stroke={bright} fill="#151747"/>
        <rect x="-14" y="-49" width="28" height="24" rx="5" fill={top}/>
        <path d="M-9-49v-7a9 9 0 0 1 18 0v7" fill="none" strokeWidth="3" stroke={bright}/>
        <path d="M0-40v7" stroke="#0c2761" strokeWidth="4"/>
      </g>;
    case 'network':
      return <g transform="translate(0 -43)">
        <circle r="40" fill={colour}/>
        <g transform="rotate(-23)" fill="none" stroke={bright}>
          <ellipse rx="20" ry="40"/>
          <ellipse rx="40" ry="10"/>
          <path d="M-35-20Q0-35 35-20M-35 20Q0 35 35 20M0-40V40"/>
        </g>
        <ellipse rx="57" ry="11" transform="rotate(-35)" fill="none"/>
        <circle className="lab-slice__light" cx="45" cy="-33" r="5" fill={bright}/>
      </g>;
    case 'model':
      return <g transform="translate(0 -43)">
        {[-24,0,24].flatMap(y => [-40,-14,14,40].map(z =>
          <path key={y + '-' + z} d={'M-39 ' + y + 'L0 ' + z + 'L39 0'} stroke={bright} strokeOpacity=".72" fill="none"/>))}
        {[-24,0,24].map(y => <circle key={y} cx="-39" cy={y} r="8" fill={colour}/>)}
        {[-40,-14,14,40].map(z => <circle key={z} cx="0" cy={z} r="8" fill={top}/>)}
        <circle cx="39" r="10" fill={top} className="lab-slice__light"/>
      </g>;
    case 'phone':
      return <g transform="skewY(11)">
        <rect x="-27" y="-92" width="54" height="99" rx="10" fill={colour}/>
        <rect x="-22" y="-87" width="44" height="89" rx="7" fill="#101849"/>
        <path d="M-5-82H5M-5-3H5M-13-38H13M-13-28H3" stroke={bright} strokeWidth="3"/>
        <rect x="-14" y="-71" width="28" height="22" rx="3" fill={top}/>
      </g>;
    case 'identity':
    case 'alert':
    case 'browser':
    case 'test':
      return <g transform="skewY(12)">
        <rect x="-47" y="-78" width="94" height="76" fill={colour} rx="7"/>
        <rect x="-42" y="-62" width="84" height="55" fill="#101536" rx="3"/>
        {[-37,-30,-23].map(x => <circle key={x} cx={x} cy="-70" r="1.8" fill={bright}/>)}
        {kind === 'identity' ? <>
          <circle cx="-22" cy="-40" r="10" fill={top}/>
          <path d="M-36-18Q-22-38-8-18" fill={top}/>
          <path d="M0-46H30M0-34H19M0-22H30" stroke={bright} strokeWidth="3"/>
        </> : kind === 'test' ? [-48,-34,-20].map(y =>
          <path key={y} d={'M-32 ' + y + 'l4 4 8-9m10 5h38'} stroke={bright} strokeWidth="3" fill="none"/>) :
          kind === 'alert' ? <path d="M-36-34h18l10-21 13 40 11-23 8 4h12" stroke="#ffd687" strokeWidth="3" fill="none"/> :
          <>
            <path d="M-31-48h44M-31-36h27M-31-24h34" stroke={bright} strokeWidth="4"/>
            <path d="M14-39l34 15-14 5 8 15-9 4-8-15-11 10Z" fill="#ffcd73"/>
          </>}
      </g>;
  }
}

/** An illustration of the two systems in the exercise. The rail below tracks actual saved tasks. */
export default function GuidedScene({ id, completed }: { id: string; completed: boolean[] }) {
  const [left,right] = examples[id] ?? ['browser','database'];
  return <div className="lab-slice" aria-hidden="true">
    <svg viewBox="0 0 320 180" fill="none" strokeLinejoin="round" strokeLinecap="round" stroke="#9cd5f7" strokeWidth="1.55">
      <defs>
        <linearGradient id="work-face" x2="1" y2=".45">
          <stop stopColor="#12888b"/><stop offset=".5" stopColor="#14677c"/><stop offset="1" stopColor="#113450"/>
        </linearGradient>
        <linearGradient id="work-top" x2="1" y2=".3">
          <stop stopColor="#7ff5dc"/><stop offset="1" stopColor="#5de8ff"/>
        </linearGradient>
        <pattern id="work-grid" width="48" height="24" patternUnits="userSpaceOnUse">
          <path d="M0 0 48 24M0 24 48 0" stroke="#73c7ff" strokeWidth="1" opacity=".2"/>
        </pattern>
      </defs>
      <rect width="320" y="0" height="180" fill="url(#work-grid)" stroke="none"/>
      <path d="M77 136 146 101L172 112 242 77" stroke="#0ea5a4" strokeWidth="8" opacity=".2"/>
      <path className="lab-slice__circuit" d="M77 136 146 101L172 112 242 77" stroke="#65ecff" strokeWidth="2.5"/>
      {([[left,82,121],[right,237,108]] as const).map(([object,x,y]) =>
        <g key={x} transform={'translate(' + x + ' ' + y + ')'}>
          <path d="M-66 5V15L0 47 66 15V5Z" fill="#173f6b" stroke="#48b8cb"/>
          <path d="M-66 5 0-27 66 5 0 37Z" fill="#131d4f" stroke="#74d9ff"/>
          <path d="M-50 5 0-19 50 5 0 29Z" fill="#19637f" stroke="#55bacc"/>
          <g className="lab-slice__object"><ObjectArt kind={object}/></g>
        </g>)}
    </svg>
    <div className="lab-slice__rail">
      <span>{completed.filter(Boolean).length} / {completed.length} tasks</span>
      {completed.map((done, i) => <i key={i} data-done={done}/>)}
    </div>
  </div>;
}
