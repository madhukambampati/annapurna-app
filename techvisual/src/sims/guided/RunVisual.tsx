import type { ReactNode } from 'react';
import type { LabVisual } from './experiments';
import { ButtonTrace, LossTrace, NetworkTrace, TaskSlots, TestPyramid } from './TraceVisuals';

/** The adjacent evidence list retains the complete text trace for screen readers. */
function Stage({ title, result, children }: { title: string; result: string; children: ReactNode }) {
  return <figure className="run-view" aria-hidden="true">
    <figcaption className="run-header">{title}<span>{result}</span></figcaption>
    {children}
  </figure>;
}

function Station({ title, status, value }: { title: string; status: boolean | null; value: ReactNode }) {
  return <div className="run-station run-pop" data-state={status === null ? 'idle' : status ? 'ok' : 'bad'}>
    <span>{title}</span><b>{status === null ? '• ' : status ? '✓ ' : '× '}{value}</b>
  </div>;
}

function Bar({ value, max, danger = false }: { value: number; max: number; danger?: boolean }) {
  return <svg viewBox="0 0 200 14" aria-hidden="true" className="run-bar">
    <rect width="200" height="14" rx="5" fill="var(--rv-track)"/>
    <rect className="run-fill" width={200 * value / max} height="14" rx="5" fill={danger ? 'var(--rv-fail)' : 'var(--rv-cyan)'}/>
  </svg>;
}

function SymbolMark({ icon }: { icon: 'policy' | 'parcel' | 'mobile' }) {
  return <svg viewBox="0 0 60 68" aria-hidden="true" stroke="currentColor" strokeWidth="2" fill="none" strokeLinejoin="round" strokeLinecap="round">
    {icon === 'policy' && <>
      <path d="M30 3Q16 11 5 12C4 37 10 51 30 64C50 51 56 37 55 12Q45 11 30 3Z" fill="currentColor" fillOpacity=".11"/>
      <path className="run-stroke" pathLength="1" d="M30 3Q16 11 5 12C4 37 10 51 30 64C50 51 56 37 55 12Q45 11 30 3Z" stroke="var(--rv-cyan)"/>
      <circle cx="30" cy="26" r="7"/><path d="M17 44Q30 29 43 44"/>
    </>}
    {icon === 'parcel' && <>
      <path d="M4 19 30 6 56 19 30 32Z" fill="currentColor" fillOpacity=".4"/>
      <path d="M4 19v29l26 14V32M56 19v29L30 62" fill="currentColor" fillOpacity=".1"/>
      <path d="M17 13 43 26V37M10 38l8 4" stroke="var(--rv-cyan)"/>
    </>}
    {icon === 'mobile' && <>
      <rect x="11" y="2" width="38" height="64" rx="8"/>
      <path d="M26 8h8M26 60h8M19 24h22M19 32h15M19 40h18" stroke="var(--rv-cyan)"/>
    </>}
  </svg>;
}

export function RunVisual({ view }: { view: LabVisual }) {
  switch (view.kind) {
    case 'partitions': {
      const elapsed = Math.max(0, ...view.timeline.map(t => t.start + t.duration));
      return <Stage title="Task slots" result={elapsed + ' ms'}>
        {elapsed ? <TaskSlots {...view}/> : <div className="run-summary">Plan ready · no tasks scheduled</div>}
      </Stage>;
    }
    case 'sales':
      return <Stage title="Sales rows" result={view.rows.filter(row => row.selected).length + ' of ' + view.rows.length + ' included'}>
        {view.rows.map(row => <div className="run-sale" key={row.price}>
          <span>{row.region === 1 ? 'East' : 'West'} · ${row.price}</span>
          <Bar value={row.selected ? row.price : 0} max={40}/>
          <span>{row.selected ? 'Included' : 'Filtered'}</span>
        </div>)}
      </Stage>;
    case 'button':
      return <Stage title="Pay button" result="Lookup timeline"><ButtonTrace {...view}/></Stage>;
    case 'polls':
      return <Stage title="One payment" result={view.reads.length + ' receipt ' + (view.reads.length === 1 ? 'check' : 'checks')}>
        <div className="run-stations">
          {view.reads.map(read => {
            const [time, text] = read.split(' · ');
            return <Station key={read} title={time!} value={text} status={text === 'pending' ? null : text === 'order 17'}/>;
          })}
        </div>
      </Stage>;
    case 'pipeline':
      return <Stage title="Jenkins" result="Revision 27">
        <div className="run-stations">
          <Station title="Agent" status={view.online || null} value={view.online ? 'Ready' : 'Queued'}/>
          <Station title="Tests" status={view.online ? view.passed : null} value={!view.online ? 'Waiting' : view.passed ? 'Passed' : 'Failed'}/>
          <Station title="cart.zip" status={view.passed || null} value={view.passed ? 'Archived' : 'Blocked'}/>
          <Station title="JUnit" status={view.online ? view.report : null} value={view.report ? 'Saved' : 'Absent'}/>
        </div>
      </Stage>;
    case 'pyramid':
      return <Stage title="Test pyramid" result={view.time + ' s total'}><TestPyramid {...view}/></Stage>;
    case 'policy':
      return <Stage title="Permission check" result={view.identity}>
        <div className="run-policy">
          <SymbolMark icon="policy"/>
          <div>{view.decisions.map(([name, allowed]) => <Station key={name} title={name} status={allowed}
            value={allowed === null ? 'Not sent' : allowed ? 'Allowed' : 'Denied'}/>)}</div>
        </div>
      </Stage>;
    case 'network':
      return <Stage title="Private route" result={!view.route ? 'No route' : !view.tunnel ? 'Disconnected' : !view.app ? 'Denied' : 'Reachable'}>
        <NetworkTrace {...view}/>
      </Stage>;
    case 'incident':
      return <Stage title="Checkout incident" result={view.prevention ? 'Health check assigned' : 'No release gate'}>
        <div className="run-stations">
          <Station title="09:02" status={false} value="40% errors"/>
          <Station title="09:04" status={view.reverted || null} value={view.reverted ? 'Reverted' : 'No change'}/>
          <Station title="09:06" status={view.measured ? view.reverted : null}
            value={!view.measured ? 'Unknown' : view.reverted ? '0% errors' : '40% errors'}/>
        </div>
      </Stage>;
    case 'batch':
      return <Stage title="After two loads" result={view.rows.length + ' rows'}>
        {!view.rows.length && <div className="run-summary">Validation blocked the load</div>}
        <div className="run-stations">{view.rows.map(({id,dollars}, i) => {
          const duplicate = view.rows.some((r, j) => j < i && r.id === id);
          const value = dollars === undefined ? '' : ' · $' + dollars.toFixed(2);
          return <Station key={i} title={'Row ' + (i+1) + value} value={!id ? 'Blank ID' : duplicate ? id + ' repeated' : 'ID ' + id}
            status={id && !duplicate ? null : false}/>;
        })}</div>
      </Stage>;
    case 'refund':
      return <Stage title="Refunds" result="Boundary cases">
        <div className="run-refunds">{view.cases.map(([amount, route]) =>
          <div className="run-receipt run-pop" key={amount}><b>${amount}</b>{route}</div>)}</div>
      </Stage>;
    case 'shipping':
      return <Stage title={view.saved ? 'Order saved' : 'Order blocked'} result={view.queued ? 'Event 42 queued' : 'Queue empty'}>
        <div className="run-parcels">
          {Array.from({ length: view.parcels }, (_,i) => <div className="run-pop" key={i}><SymbolMark icon="parcel"/></div>)}
          <span data-state={view.parcels > 1 ? 'bad' : view.parcels ? 'ok' : 'idle'}>
            {view.parcels === 1 ? '1 parcel' : view.parcels === 2 ? '2 parcels · duplicate' : 'No parcels'}
          </span>
        </div>
      </Stage>;
    case 'budget':
      return <Stage title="Recovery budget" result={view.backup ? 'Backup retained' : 'No backup'}>
        {([['Cost units', view.cost, 90], ['Staff hours', view.hours, 2], ['Minutes', view.minutes, 5]] as const).map(([label, value, limit]) =>
          <div className="run-sale" key={label}><span>{label}</span>
            <Bar value={value} max={Math.max(limit,value)} danger={value > limit}/>
            <span data-state={value > limit ? 'bad' : 'ok'}>{value} / {limit}</span>
          </div>)}
      </Stage>;
    case 'workers':
      return <Stage title={view.parallel ? 'Parallel · 4 s' : 'Sequential · 8 s'} result={view.separate ? '2 reports' : '1 report'}>
        <svg viewBox="0 0 276 63" className="run-plot">
          {[0,1].map(i => <g key={i} transform={'translate(0 ' + i*31 + ')'}>
            <text x="0" y="17">Worker {view.parallel ? i+1 : 1}</text>
            <rect className="run-fill" x={72+(view.parallel ? 0 : i*102)} y="0" width="99" height="25" rx="5" fill={view.collision ? 'var(--rv-fail)' : 'var(--rv-cyan)'}/>
            <text x={84+(view.parallel ? 0 : i*102)} y="17" fill="var(--rv-ink)">Cart · {view.collision ? 3 : i+1}</text>
          </g>)}
        </svg>
      </Stage>;
    case 'browser':
      return <Stage title="/orders/7" result="Direct navigation">
        <div className="run-window">
          <div>{view.hasId ? 'GET /api/orders/7' : 'Missing component state'}</div>
          <b className="run-pop" data-state={view.hasId && !view.failed ? 'ok' : 'bad'}>
            {!view.hasId ? 'No selection' : view.failed ? 'Request timed out' : 'Order 7 · paid'}
          </b>
        </div>
      </Stage>;
    case 'mobile':
      return <Stage title="Reopened app" result={view.signed && view.newer ? 'Release checks passed' : 'Build blocked'}>
        <div className="run-policy"><SymbolMark icon="mobile"/>
          <Station title="Draft" status={view.restored} value={view.restored ? 'Buy milk' : 'Empty'}/>
        </div>
      </Stage>;
    case 'loss':
      return <Stage title="Training step" result={view.reset ? 'Limit exceeded' : 'Squared error'}><LossTrace {...view}/></Stage>;
  }
}
