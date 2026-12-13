import { useId } from 'react';
import { basis, describeGate, formatAmplitude, SHOTS, MAX_GATES, type Circuit, type Gate, type Observation, type Vector, type Width } from './circuit';

interface TimelineProps {
  width: Width;
  gates: readonly Gate[];
  position: number;
}

/** Time runs to the right. The dotted destination is the next free gate slot. */
export function CircuitDrawing({ width, gates, position }: TimelineProps) {
  const description = gates.map((g, n) => (n + 1) + '. ' + describeGate(g)).join(', ');
  const row = (n: number) => 34 + n * 50;
  const col = (n: number) => 80 + n * 42;
  const caption = description ? description + '. Showing step ' + position + '.' : 'No gates yet.';
  return (
    <svg className="qc-circuit" viewBox={'0 0 444 ' + (width === 1 ? 68 : 118)} role="img" aria-label={'Circuit. Starts at ' + (width === 1 ? '0. ' : '00. ') + caption}>
      {Array.from({ length: width }, (_, i) => {
        const y = row(i);
        return <g key={i}>
          <text x="2" y={y + 5} fill="#f2f5ff" fontWeight="bold" fontSize="17">q{i}</text>
          <text x="29" y={y + 5} fill="#c7c8ec" fontSize="17">|0⟩</text>
          <path d={'M54 ' + y + ' H420'} stroke="#565e88" strokeWidth="2"/>
          <path d={'M54 ' + y + ' H' + (position === gates.length ? 420 : col(position) - 20)} stroke={i ? '#c8a5ff' : '#60e7ff'} strokeWidth="2"/>
          <g transform={'translate(424 ' + y + ')'} stroke="#ddeaff" strokeWidth="1.8" fill="none">
            <path d="M-10 5A10 10 0 0 1 10 5M0 5L7 -7" />
            <circle cy="5" r="1.6" fill="#ddeaff"/>
          </g>
        </g>;
      })}
      {gates.length < MAX_GATES && Array.from({ length: width }, (_, i) =>
        <rect key={i} x={col(gates.length) - 15} y={row(i) - 15} width="30" height="30" rx="8" fill="#111735" stroke="#7991bf" strokeWidth="1.5" strokeDasharray="3 3"/>)}
      {gates.map((gate, n) => {
        const y = row(gate.wire);
        const selected = position === n + 1;
        const color = gate.name === 'H' ? '#60e7ff' : gate.name === 'X' ? '#d7b1ff' : gate.name === 'CNOT' ? '#8ff3d6' : '#ffce87';
        return <g key={n} transform={'translate(' + col(n) + ' 0)'} opacity={position > n ? 1 : 0.48} className={selected ? 'qc-circuit-selected' : undefined} style={{ color }}>
          {selected && <rect x="-20" y="9" width="40" height={width === 1 ? 50 : 100} fill="currentColor" fillOpacity=".08" rx="10" stroke="currentColor" strokeOpacity=".42"/>}
          {gate.name === 'CNOT' ? <>
            <path stroke={color} strokeWidth="3" d="M0 34V84"/>
            <circle cy={y} r="7" fill={color} stroke="#121934" strokeWidth="2"/>
            <g transform={'translate(0 ' + row(1 - gate.wire) + ')'} stroke={color} strokeWidth="2.6">
              <circle r="14" fill="#15243c"/>
              <path d="M-14 0H14M0 -14V14"/>
            </g>
          </> : <>
            <rect x="-16" y={y - 16} width="32" height="32" rx="8" fill={color}/>
            <text x="0" y={y + 7} textAnchor="middle" fill="#0a1227" fontWeight="800" fontSize="20">{gate.name}</text>
          </>}
        </g>;
      })}
    </svg>
  );
}

const angles = Array.from({ length: 73 }, (_, n) => n * Math.PI / 36);
const latitude = Math.PI / 9;
const axis = (x: number, y: number, z: number): Vector => ({ x, y, z });

/** Orthographic projection of a unit sphere. Rotating the view leaves the state unchanged. */
function project({ x, y, z }: Vector, angle: number, scale = 79) {
  const horizontal = x * Math.cos(angle) - y * Math.sin(angle);
  const depth = x * Math.sin(angle) + y * Math.cos(angle);
  return [
    108 + scale * horizontal,
    108 - scale * (z * Math.cos(latitude) - depth * Math.sin(latitude)),
  ] as const;
}

function circlePath(angle: number, height: number, longitude?: number) {
  const radius = Math.sqrt(1 - height * height);
  return angles.map(t => {
    const a = Math.cos(t), b = Math.sin(t);
    const point = longitude === undefined
      ? axis(a * radius, b * radius, height)
      : axis(a * Math.cos(longitude), a * Math.sin(longitude), b);
    const [x, y] = project(point, angle);
    return x.toFixed(1) + ',' + y.toFixed(1);
  }).join(' ');
}

const directions = [
  { v: axis(0, 0, 1), label: '0' }, { v: axis(0, 0, -1), label: '1' },
  { v: axis(1, 0, 0), label: 'x' }, { v: axis(0, 1, 0), label: 'y' },
];

export function BlochSphere({ vector, wire, angle }: { vector: Vector; wire: number; angle: number }) {
  const id = useId();
  const color = wire ? '#d0a5ff' : '#62efff';
  const [x, y] = project(vector, angle);
  const centred = Math.hypot(vector.x, vector.y, vector.z) < 1e-8;
  const coordinates = [vector.x, vector.y, vector.z].map(v => Number(v.toFixed(3))).join(', ');
  const description = centred ? 'At the centre. This qubit alone is maximally mixed.' : 'Coordinates x, y, z are ' + coordinates + '.';
  return <svg viewBox="0 0 216 216" role="img" className="qc-sphere" aria-label={'Bloch sphere for q' + wire + '. ' + description}>
    <defs>
      <radialGradient id={id + '-orb'} cx=".34" cy=".24" r=".82">
        <stop stopColor={color} stopOpacity=".32"/>
        <stop offset=".52" stopColor="#344490" stopOpacity=".34"/>
        <stop offset=".91" stopColor="#4455aa" stopOpacity=".21"/>
        <stop offset="1" stopColor={color} stopOpacity=".36"/>
      </radialGradient>
      <radialGradient id={id + '-spark'}>
        <stop stopColor={color} stopOpacity=".9"/>
        <stop offset="1" stopColor={color} stopOpacity="0"/>
      </radialGradient>
    </defs>
    <circle cx="108" cy="108" r="79" stroke={color} strokeOpacity=".84" fill={'url(#' + id + '-orb)'}/>
    <g fill="none" stroke={color}>
      {[-0.8, -0.48, 0, 0.48, 0.8].map(h => <polyline key={h} points={circlePath(angle, h)} opacity={h === 0 ? 0.76 : 0.22}/>)}
      {angles.slice(0, 6).map((_, i) => <polyline key={i} points={circlePath(angle, 0, i * Math.PI / 6)} opacity=".24"/>)}
    </g>
    <g textAnchor="middle" fontSize="16" fontWeight="700" fill="#e2ecff">
      {directions.map(({ v, label }) => {
        const [a, b] = project(v, angle, 91);
        const [tx, ty] = project(v, angle, 103);
        return <g key={label}>
          <path d={'M' + (216 - a) + ' ' + (216 - b) + 'L' + a + ' ' + b} fill="none" stroke="#b1caff" strokeOpacity=".64" strokeDasharray="3 4"/>
          <text x={tx} y={ty + 5}>{label}</text>
        </g>;
      })}
    </g>
    <circle cx="108" cy="108" r="3" fill="#e7ecff"/>
    <g key={coordinates} fill={color}>
      {!centred && <g transform={'rotate(' + Math.atan2(y - 108, x - 108) * 180 / Math.PI + ' 108 108)'}>
        <path className="qc-vector" stroke={color} strokeWidth="3.6" strokeLinecap="round" pathLength="1" d={'M108 108h' + Math.hypot(x - 108, y - 108)}/>
        <path transform={'translate(' + (108 + Math.hypot(x - 108, y - 108)) + ' 108)'} d="M0 0L-11 -5V5Z"/>
      </g>}
      <circle cx={x} cy={y} r="21" fill={'url(#' + id + '-spark)'}/>
      {centred && <circle cx={x} cy={y} r="10" fill="none" stroke={color} strokeWidth="1.8"/>}
      <circle cx={x} cy={y} r={centred ? 4 : 3} fill="#fff"/>
    </g>
  </svg>;
}

export function Readings({ circuit, sample }: { circuit: Circuit; sample: Observation | null }) {
  return <table className="qc-readings" data-testid="quantum-results">
    <caption className="visually-hidden">Ideal chances and observed counts for each result. Amplitudes are rounded.</caption>
    <thead><tr><th scope="col">Result</th><th scope="col">Amplitude</th><th scope="col">Ideal</th><th scope="col">Shots</th></tr></thead>
    <tbody>{circuit.probabilities.map((p, i) => {
      const name = basis(i, circuit.width);
      return <tr key={name} data-outcome={name}>
        <th scope="row">{name}</th>
        <td className="qc-amplitude">{formatAmplitude(circuit.amplitudes[i]!)}</td>
        <td className="qc-probability"><span>{Number((100 * p).toFixed(2))}%</span><i aria-hidden="true"><b style={{ width: p * 100 + '%' }}/></i></td>
        <td data-count={sample?.counts[i]} className="qc-observed">
          {sample ? <>{sample.counts[i]}<i aria-hidden="true"><b style={{ width: 100 * sample.counts[i]! / SHOTS + '%' }}/></i></> : '—'}
        </td>
      </tr>;
    })}</tbody>
  </table>;
}
