import type { Order, sample } from './models';
import './exercise-visuals.css';

export function TicketStrip({ quantity, wired, billed }: { quantity: string; wired: boolean; billed: number | null }) {
  const count = /^[1-9]$/.test(quantity) ? Number(quantity) : 0;
  return <figure className="run-view ticket-strip">
    <figcaption>Ticket desk <span>{wired ? 'Listener connected' : 'No submit listener'}</span></figcaption>
    <div className="ticket-strip__slots" aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => <svg key={i} viewBox="0 0 24 36" data-filled={i < count}>
        <path d="M3 1H21Q23 1 23 3V22a3 3 0 0 0 0 6V33Q23 35 21 35H3Q1 35 1 33V28a3 3 0 0 0 0-6V3Q1 1 3 1Z" />
        <path d="M12 5l2.1 4.4 5 .7-3.5 3.5.8 5L12 16.2l-4.4 2.4.8-5-3.5-3.5 5-.7Z" fill="var(--rv-ink)"/>
        <path d="M5 25h14" stroke="var(--rv-ink)" strokeDasharray="2 2"/>
      </svg>)}
    </div>
    <div>{count ? count + ' × $4' : 'Enter 1 to 9 tickets'} <strong>{billed === null ? 'Awaiting bill' : 'Submitted · $' + billed}</strong></div>
  </figure>;
}

const gates = [
  { title: 'Access', icon: 'M0 -15 13 -10V-2Q13 9 0 16Q-13 9-13-2V-10ZM-6 -1 -1 4 6-4' },
  { title: 'Quantity', icon: 'M-10 -14H4L11-7V14H-10ZM4 -14V-7H11M-5 3 0 7 6 0' },
  { title: 'Storage', icon: 'M-13 -9a13 5 0 1 0 26 0a13 5 0 1 0-26 0V9a13 5 0 0 0 26 0V-9M-13 0a13 5 0 0 0 26 0' },
];

/** A check is only marked passed if the request actually reached it. */
export function RequestTrace({ order, status }: { order: Order; status?: number }) {
  const stopped = status === 401 || status === 403 ? 0 : status === 400 ? 1 : status && status >= 400 ? 2 : 3;
  const state = gates.map((gate, i) => {
    const skipped = i === 0 ? !order.protect : i === 1 && (!order.validate || order.method === 'GET');
    if (i > stopped) return { ...gate, label: 'Not reached', tone: 'muted' };
    if (i === stopped) return { ...gate, label: status === 503 ? 'Offline' : status === 404 ? 'Empty' : 'Rejected', tone: 'fail' };
    if (skipped) return { ...gate, label: order.method === 'GET' && i === 1 ? 'N/A' : 'Bypassed', tone: 'warn' };
    if (!status) return { ...gate, label: i === 2 && !order.online ? 'Offline' : 'Ready', tone: 'muted' };
    return { ...gate, label: i < 2 ? 'Passed' : status === 201 ? 'Saved' : 'Read', tone: 'pass' };
  });
  return <figure className="run-view request-trace">
    <figcaption>{order.method} · {order.actor}<span>{status ? 'HTTP ' + status : 'Ready to send'}</span></figcaption>
    <svg viewBox="0 0 300 62" aria-hidden="true" fill="none">
      {[0,1].map(i => <g key={i} transform={'translate(' + (75 + i * 100) + ' 31)'}>
        <path d="M0 0H50" stroke="var(--rv-track)" strokeWidth="3" />
        {status && i < stopped && <path d="M0 0H50m-5-5 5 5-5 5" className="request-trace__packet" stroke="var(--rv-cyan)" strokeWidth="2.5" />}
      </g>)}
      {state.map(({ icon, tone, title }, i) => <g key={title} transform={'translate(' + (50 + i * 100) + ' 31)'} data-tone={tone} stroke="currentColor">
        <circle r="29" strokeOpacity=".18" fill="currentColor" fillOpacity=".07" />
        <circle r="24" strokeWidth="1.5" fill="var(--rv-ink)" />
        <path d={icon} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      </g>)}
    </svg>
    <div className="request-trace__labels">{state.map(g => <div key={g.title}>{g.title}<strong data-tone={g.tone}>{g.label}</strong></div>)}</div>
  </figure>;
}

type Group = { name: string; value: number | null };
export function SalesBars({ groups, total, revenue }: { groups: Group[]; total: number; revenue: boolean }) {
  return <figure className="run-view sales-bars">
    <figcaption>{revenue ? 'Regional revenue' : 'Order volume'}<span>Total · {revenue ? '$' : ''}{total}</span></figcaption>
    {groups.map(({ name, value }) => <div key={name}>
      <span>{name} · {value}</span>
      <svg viewBox="0 0 300 14" aria-hidden="true">
        <rect width="300" height="14" rx="5" fill="var(--rv-track)" />
        <rect className="sales-bars__amount" width={300 * (value ?? 0) / total} height="14" rx="5" fill={name === 'East' ? 'var(--rv-cyan)' : 'var(--rv-lilac)'} />
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={'M' + (i+1)*30 + ' 0v14'} stroke="var(--rv-ink)" strokeWidth="2" />)}
      </svg>
      <meter className="visually-hidden" aria-label={name} value={value ?? 0} max={total} />
    </div>)}
  </figure>;
}

const panels = {
  latency: { name: 'Mean latency', unit: ' ms', max: 800, baseline: 80 },
  errors: { name: 'Error share', unit: '% errors', max: 100, baseline: 0 },
  rate: { name: 'Request rate', unit: ' request/s', max: 2, baseline: 1 },
};

type Snapshot = ReturnType<typeof sample>;
export function SampleGauge({ panel, data }: { panel: keyof typeof panels; data: Snapshot }) {
  const { name, unit, max, baseline } = panels[panel];
  const value = data[panel];
  const angle = 180 * value / max;
  const arc = 'M26 100a84 84 0 0 1 168 0';
  return <figure className="run-view sample-gauge">
    <figcaption>{name}<span>10 s sample</span></figcaption>
    <svg viewBox="0 0 220 112" aria-hidden="true" fill="none">
      <path d={arc} stroke="var(--rv-track)" strokeWidth="12" strokeLinecap="round" />
      <path d={arc} stroke={value > baseline ? 'var(--rv-warn)' : 'var(--rv-cyan)'} strokeWidth="12" pathLength="180" strokeDasharray="180" strokeDashoffset={180 - angle} className="sample-gauge__arc" />
      {Array.from({length:21}, (_,i) => <path key={i} d={i%5 ? 'M13 100h3' : 'M10 100h6'} stroke="var(--rv-muted)" strokeWidth="1.4" transform={'rotate(' + i * 9 + ' 110 100)'} />)}
      <path d={arc} stroke="var(--rv-white)" strokeWidth="8" strokeLinecap="round" pathLength="180" strokeDasharray="0 181" strokeDashoffset={-angle} className="sample-gauge__arc" />
      <text x="110" y="80" textAnchor="middle" fill="var(--rv-white)" fontSize="33" fontWeight="700">{value}</text>
      <text x="110" y="99" textAnchor="middle" fill="var(--rv-muted)" fontSize="12">{unit}</text>
    </svg>
    <div className="sample-gauge__limits"><span>0</span><span>Baseline · {baseline}{unit}</span><span>{max}</span></div>
    <meter className="visually-hidden" aria-label="Panel value" value={value} max={max}>{value}{unit}</meter>
    <span className="visually-hidden">{value}{unit}</span>
  </figure>;
}
