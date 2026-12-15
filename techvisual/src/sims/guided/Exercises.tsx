import { useState } from 'react';
import { useVisualRun } from './useVisualRun';
import { RequestTrace, SalesBars, SampleGauge, TicketStrip } from './ExerciseVisuals';
import { cleanSales, groupSales, handleOrder, sample, salesQuery, type Order, type Receipt } from './models';

export type ExerciseProps = { pass: (number: number) => void };

export function Checkout({ pass }: ExerciseProps) {
  const [semantic, setSemantic] = useState(false);
  const [layout, setLayout] = useState('fixed');
  const [narrow, setNarrow] = useState(false);
  const [wired, setWired] = useState(false);
  const [quantity, setQuantity] = useState('1');
  const [message, setMessage] = useState('No bill yet');
  const [broken, setBroken] = useState(false);
  const [billed, bill] = useState<number | null>(null);
  const fits = narrow && layout !== 'fixed';
  const submit = () => {
    if (!wired) { bill(null); setBroken(true); setMessage('No handler ran. The bill stayed empty.'); return; }
    if (!/^[1-9]$/.test(quantity)) { bill(null); setMessage('Enter 1 to 9 tickets.'); return; }
    bill(Number(quantity) * 4);
    setMessage('Bill · $' + Number(quantity) * 4 + (!broken ? ' · Disconnect the listener, submit once, then reconnect it.' : !fits ? ' · Check a responsive layout in narrow preview.' : quantity !== '3' ? ' · To verify the repair, submit 3 tickets and check for $12.' : ''));
    if (broken && quantity === '3' && fits) pass(3);
  };
  return <>
    <p>A linked label gives the input an accessible name for screen readers. The separate HTML name attribute sets the key for submitting form data. A form groups the controls, and pressing Enter in its input can submit it. A plain div just groups content.</p>
    <div className="bench-controls">
      <label><input type="checkbox" checked={semantic} onChange={e => { setSemantic(e.target.checked); if (e.target.checked) pass(1); }} /> Use a labelled form</label>
      <label>CSS layout<select value={layout} onChange={e => setLayout(e.target.value)}>
        <option value="fixed">Fixed · 440px</option><option value="flex">Flexbox · wrap</option><option value="grid">Grid · auto-fit</option>
      </select></label>
      <label><input type="checkbox" checked={narrow} onChange={e => setNarrow(e.target.checked)} /> Narrow preview</label>
      <label><input type="checkbox" checked={wired} onChange={e => setWired(e.target.checked)} /> Connect submit listener</label>
    </div>
    <p>Flexbox wraps a row when it runs out of room. Grid makes as many columns as fit. Test each layout in the small frame.</p>
    <button type="button" className="btn" onClick={() => { if (fits) pass(2); setMessage(!narrow ? 'Switch to narrow preview first.' : layout === 'fixed' ? 'Overflow. The row is wider than the frame.' : 'Both controls fit the narrow frame.'); }}>Check fit</button>
    {/* The fixed-width example scrolls inside the preview. Keyboard users also need to inspect the clipped controls. */}
    <div tabIndex={layout === 'fixed' ? 0 : undefined} className={narrow ? 'bench-frame bench-narrow' : 'bench-frame'} role="region" aria-label="Ticket preview">
      {semantic ? <form className={'bench-' + layout} onSubmit={e => { e.preventDefault(); submit(); }}>
        <label htmlFor="qty">Tickets at $4<input id="qty" inputMode="numeric" maxLength={2} value={quantity} onChange={e => setQuantity(e.target.value)} /></label>
        <button type="submit" className="btn btn--primary">Calculate bill</button>
      </form> : <div className={'bench-' + layout}><div>Tickets at $4</div><div>Calculate bill (plain text)</div></div>}
    </div>
    {semantic && <TicketStrip quantity={quantity} wired={wired} billed={billed} />}
    <p role="status">{message}</p>
    <p>The DOM is the browser’s working copy of the page. A listener runs a function when an event happens. This one reads the quantity and updates the bill.</p>
    <pre>{semantic ? '<form>\n  <label for="qty">Tickets at $4</label>\n  <input id="qty">\n  <button>Calculate bill</button>\n</form>\n<output id="bill"></output>' : '<div>Tickets at $4</div>\n<div>Calculate bill</div>'}</pre>
    <pre>{layout === 'flex' ? 'form { display: flex; flex-wrap: wrap; }' : layout === 'grid' ? 'form { display: grid; grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr)); }' : 'form { width: 440px; }'}</pre>
    {wired && semantic && <pre>{`const form = document.querySelector("form");
form.addEventListener("submit", event => {
  event.preventDefault();
  const value = document.querySelector("#qty").value;
  document.querySelector("#bill").textContent =
    /^[1-9]$/.test(value) ? "$" + Number(value) * 4 : "Enter 1 to 9 tickets.";
});`}</pre>}
    <p>Keep the labelled form and responsive narrow layout for the final test. For safety this preview always prevents page navigation. A real checkout must validate again on the server.</p>
  </>;
}

export function Service({ pass }: ExerciseProps) {
  const [req, set] = useState<Order>({ actor: 'guest', method: 'POST', quantity: '0', online: true, protect: false, validate: false });
  const [receipt, save] = useState<Receipt | null>(null);
  const [trace, capture] = useState<{ order: Order; status: number; run: number }>();
  const [verified, verify] = useState<number[]>([]);
  const [restart, setRestart] = useState(false);
  const [safe, setSafe] = useState(false);
  const [history, log] = useState<string[]>([]);
  const record = (line: string) => log(old => [line, ...old].slice(0, 6));
  const { visual, pending, start } = useVisualRun<ReturnType<typeof handleOrder>>(({ status, body, receipt: next }) => {
    record(req.actor + ' · ' + req.method + (req.method === 'POST' ? ' /orders' : ' /orders/latest') + ' → ' + status + ' ' + body);
    save(next);
    capture({ order: req, status, run: (trace?.run ?? 0) + 1 });
    if (status === 401 || status === 403) {
      if (req.method === 'POST') {
        const codes = [...new Set([...verified, status])];
        verify(codes);
        if (codes.length === 2) pass(1);
      }
    }
    const guarded = req.protect && req.validate && req.actor === 'clerk';
    if (status === 400 && guarded && req.quantity === '0') pass(2);
    if (status === 503 && guarded && req.method === 'POST') pass(3);
    if (status === 201) { setRestart(false); setSafe(guarded); }
    if (status === 200 && restart && safe && guarded) pass(4);
  });
  return <>
    <p>Authentication asks who signed in. Authorisation asks whether that person can write. Validation checks the quantity before attempting storage. Try an unguarded request first and see what slips through.</p>
    <div className="bench-controls">
      <label>Request<select disabled={!!pending} value={req.method} onChange={e => set({ ...req, method: e.target.value as Order['method'] })}><option value="POST">POST /orders</option><option value="GET">GET /orders/latest</option></select></label>
      <label>Identity<select disabled={!!pending} value={req.actor} onChange={e => set({ ...req, actor: e.target.value as Order['actor'] })}>{['guest','reader','clerk'].map(v => <option key={v}>{v}</option>)}</select></label>
      <label>Quantity<input maxLength={4} disabled={!!pending || req.method === 'GET'} value={req.quantity} onChange={e => set({ ...req, quantity: e.target.value })} /></label>
      {([['protect','Require sign-in and check role'],['validate','Validate quantity'],['online','Storage connected']] as const).map(([key,label]) =>
        <label key={key}><input type="checkbox" disabled={!!pending} checked={req[key]} onChange={e => set({ ...req, [key]: e.target.checked })} /> {label}</label>)}
    </div>
    <button type="button" className="btn btn--primary" disabled={!!pending} onClick={() => start(handleOrder(req, receipt))}>Send request</button>{' '}
    <button type="button" className="btn" disabled={!!pending} onClick={() => { setRestart(true); capture(undefined); log(['Service restarted · request history cleared']); }}>Restart service</button>
    <div ref={visual}>
      <RequestTrace key={pending ? (trace?.run ?? 0) + 1 : trace?.run} order={req}
        status={pending?.status ?? (trace?.order === req ? trace.status : undefined)} />
    </div>
    <p>Access responses observed · {verified.join(', ') || 'none'}</p>
    <p>Storage · {receipt ? 'Receipt #' + receipt.id + ' · quantity ' + receipt.quantity : 'empty'}</p>
    <pre aria-live="polite">{history.join('\n') || 'Waiting for a request'}</pre>
    <p>Keep both checks on and use the clerk for the final write and read. This model keeps only the latest receipt during the exercise. In production a database can survive a process restart and keep many records. Reloading this page clears the example.</p>
  </>;
}

export function Sales({ pass }: ExerciseProps) {
  const [unique, deduplicate] = useState(false);
  const [known, exclude] = useState(false);
  const [query, edit] = useState(salesQuery.replace('SUM(amount)', 'COUNT(*)'));
  const [chart, choose] = useState('table');
  const [answer, enter] = useState('');
  const [message, show] = useState('');
  type Result = NonNullable<ReturnType<typeof groupSales>>;
  const [completed, set] = useState<Result>();
  const { visual, pending, start } = useVisualRun<Result>(r => {
    set(r);
    show(r.revenue ? 'Revenue in dollars' : 'Order count');
    if (r.revenue && unique && known) pass(2);
  });
  const result = pending ?? completed;
  const rows = cleanSales(unique, known);
  const reset = () => { set(undefined); show('Inputs changed. Run the query again.'); };
  const total = result?.groups.reduce((sum, row) => sum + (row.value ?? 0), 0) ?? 0;
  return <>
    <p>Customers 1 and 2 belong to East and West respectively. Predict which region sells more before you remove the repeat.</p>
    <div className="bench-controls">
      <label><input type="checkbox" disabled={!!pending} checked={unique} onChange={e => { deduplicate(e.target.checked); reset(); if (e.target.checked && known) pass(1); }} /> Deduplicate by order ID</label>
      <label><input type="checkbox" disabled={!!pending} checked={known} onChange={e => { exclude(e.target.checked); reset(); if (e.target.checked && unique) pass(1); }} /> Exclude unknown amounts</label>
    </div>
    <table><caption>{rows.length} orders in scope</caption><thead><tr><th>Order</th><th>Customer</th><th>Amount ($)</th></tr></thead>
      <tbody>{rows.map((r,i) => <tr key={i}><td>{r.id}</td><td>{r.customer}</td><td>{r.amount ?? 'Unknown'}</td></tr>)}</tbody></table>
    <p>JOIN matches customers to orders by ID. If the customer key repeats, a join can multiply rows. GROUP BY makes a pile per region. COUNT(*) counts rows, including incomplete ones. SUM(amount) adds known amounts.</p>
    <label>SQL · edit the example using either aggregate<textarea disabled={!!pending} value={query} rows={4} maxLength={300} onChange={e => { edit(e.target.value); reset(); }} /></label>
    <button className="btn" disabled={!!pending} onClick={() => { edit(salesQuery); reset(); }}>Load revenue example</button>{' '}
    <button className="btn btn--primary" disabled={!!pending} onClick={() => {
      const r = groupSales(rows, query);
      set(undefined);
      if (r) start(r);
      show(r ? '' : 'Unsupported SQL. Use the example join and grouping with SUM(amount) or COUNT(*).');
    }}>Run query</button>
    <p role="status">{pending ? 'Running query…' : message}</p>
    {result && <div ref={visual}>
      <label>Dashboard<select disabled={!!pending} value={chart} onChange={e => choose(e.target.value)}><option value="table">Numbers</option><option value="bar">Bar chart</option></select></label>
      {chart === 'bar' ? <SalesBars groups={result.groups} total={total} revenue={result.revenue} /> :
        result.groups.map(row => <p key={row.name}>{row.name} · {row.value}</p>)}
      <label>East share of known revenue (%)<input inputMode="numeric" value={answer} maxLength={3} onChange={e => enter(e.target.value)} /></label>
      <button className="btn" disabled={!!pending} onClick={() => {
        if (!unique || !known || !result.revenue || chart !== 'bar') return show('Use clean rows, SUM and a bar chart first.');
        if (Number(answer) * total !== result.groups.find(g => g.name === 'East')!.value! * 100) return show('Divide East revenue by total revenue, then multiply by 100.');
        pass(3); show('Correct. East accounts for 60% of known revenue. The missing West amount could change that conclusion.');
      }}>Check share</button>
    </div>}
  </>;
}

export function Dashboard({ pass }: ExerciseProps) {
  const [fault, change] = useState('healthy');
  const [panel, select] = useState<'rate' | 'errors' | 'latency'>('rate');
  const [seen, remember] = useState(false);
  const [feedback, show] = useState('');
  const s = sample(fault);
  return <>
    <p>A Prometheus counter records a cumulative count. A Grafana panel can graph a query such as <code>rate(requests_total[5m])</code> in requests per second. Here we use exact counts from ten seconds of synthetic traffic. Real rates use sampled counters.</p>
    <div className="bench-controls">
      <label>Service<select value={fault} onChange={e => { change(e.target.value); show(''); }}><option value="healthy">Normal</option><option value="slow">Slow database</option><option value="errors">Failed writes</option></select></label>
      <label>Panel<select value={panel} onChange={e => { select(e.target.value as typeof panel); show(''); }}><option value="rate">Request rate</option><option value="errors">Error share</option><option value="latency">Mean latency</option></select></label>
    </div>
    <p>Baseline · 1 request/s · 0% errors · 80 ms</p>
    <SampleGauge data={s} panel={panel} />
    <button className="btn" onClick={() => {
      if (panel !== 'latency') return show('This panel cannot show the delay. Which metric measures elapsed time?');
      if (fault === 'slow') { pass(1); remember(true); show('Mean latency jumped to 680 ms even though every request succeeded.'); }
      else if (fault === 'healthy' && seen) { pass(3); show('Back to 80 ms, with no errors. Keep monitoring beyond this short sample.'); }
      else show(fault === 'errors' ? 'Failed writes change the error share. Select Slow database to investigate a delay.' : 'This is the baseline. Sample Slow database before validating recovery.');
    }}>Sample panel</button>
    <pre>{'Log · trace=01 POST /orders ' + s.first.status + ' duration=' + s.first.duration + 'ms'}</pre>
    <p>Trace 01 · choose the slow operation. These spans run in sequence. Nested spans can overlap in production.</p>
    <div className="trace-timeline">
      <div className="trace-timeline__axis"><span>0 ms</span><span>350 ms</span><span>700 ms</span></div>
      {s.spans.map(([name,ms],i) => <button key={name} className="btn bench-span" onClick={() => {
        if (fault === 'slow' && name === 'Database') { pass(2); remember(true); show('Database time dominates. Restore normal service and compare the same panel.'); }
        else show(fault !== 'slow' ? 'This trace has no database slowdown. Switch to Slow database first.' : name + ' took ' + ms + ' ms. Find the operation that accounts for most of the 680 ms.');
      }}>{name} · {ms} ms
        <svg aria-hidden="true" viewBox="0 0 700 22">
          <rect width="700" height="22" rx="8" fill="var(--track)" />
          <path d="M350 0v22" stroke="var(--text-muted)" strokeWidth="2" />
          <rect className="trace-timeline__duration" x={s.spans.slice(0,i).reduce((total, [, duration]) => total + duration, 0)} y="1" width={ms} height="20" rx="7" fill="var(--accent)" />
        </svg>
      </button>)}
    </div>
    <p role="status">{feedback}</p>
  </>;
}
