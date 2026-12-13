import type { LabVisual } from './experiments';

/** The full text trace alongside each picture is the accessible alternative. */
export function RunVisual({ view }: { view: LabVisual }) {
  switch (view.kind) {
    case 'partitions':
      if (!view.timeline.length) return null;
      return <figure className="run-view" aria-hidden="true">
        <figcaption>Task slots · each column is 1 ms</figcaption>
        <svg viewBox="0 0 320 116">
          {Array.from({ length: 13 }, (_, i) => <path key={i} d={'M' + (42+i*22) + ' 0v96'} stroke="currentColor" opacity=".25" />)}
          {[0,1,2,3].map(i => <text key={i} x="0" y={17+i*24} fill="currentColor" fontSize="12">#{i+1}</text>)}
          {view.timeline.map(({ slot, start, duration }, i) => <g key={i} transform={'translate(' + (43+start*22) + ' ' + (slot*24) + ')'}>
            <rect width={duration*22-2} height="21" rx="4" fill="var(--accent)" />
            <text x="3" y="15" fill="var(--accent-text)" fontSize="11">P{i+1}</text>
          </g>)}
          {[0,3,6,9,12].map(t => <text key={t} x={42+t*22} y="111" textAnchor="middle" fill="currentColor" fontSize="12">{t}</text>)}
        </svg>
      </figure>;
    case 'sales':
      return <figure className="run-view" aria-hidden="true">
        <figcaption>Sales rows · which receipts reach the measure?</figcaption>
        {view.rows.map(row => <div className="run-sale" key={row.price}>
          <span>{row.region === 1 ? 'East' : 'West'} · ${row.price}</span>
          <svg viewBox="0 0 100 10"><rect height="10" width={row.price * 2.5} rx="2" fill={row.selected ? 'var(--accent)' : 'var(--border)'} /></svg>
          <span>{row.selected ? 'Included' : 'Filtered'}</span>
        </div>)}
      </figure>;
    case 'button':
      return <figure className="run-view" aria-hidden="true">
        <figcaption>Pay button · readiness vs lookup time</figcaption>
        <svg viewBox="0 0 320 70" fontSize="12" fill="currentColor">
          <text x="0" y="14">Disabled</text><text x="320" y="14" textAnchor="end">Enabled at {view.ready} ms</text>
          <rect y="22" width={view.ready*.16} height="12" rx="3" fill="var(--text-muted)" />
          <rect y="22" x={view.ready*.16} width={320-view.ready*.16} height="12" rx="3" fill="var(--accent)" />
          <path d={'M' + Math.min(view.checkedAt*.16,318) + ' 18v26'} stroke="currentColor" strokeWidth="3" />
          <text x="0" y="60">{view.clicked ? '✓ Clicked' : '× No click delivered'} · {view.checkedAt} ms</text>
        </svg>
      </figure>;
    case 'polls':
      return <figure className="run-view" aria-hidden="true">
        <figcaption>One payment · {view.reads.length} receipt checks</figcaption>
        <div className="run-polls">{view.reads.map(read => <span key={read}>{read}</span>)}</div>
      </figure>;
    case 'pipeline':
      return <figure className="run-view" aria-hidden="true">
        <figcaption>Revision 27 · pipeline record</figcaption>
        <div className="run-polls">
          <span>Agent · {view.online ? 'ready' : 'queued'}</span>
          <span>Tests · {!view.online ? 'waiting' : view.passed ? 'passed' : 'failed'}</span>
          <span>cart.zip · {view.passed ? 'archived' : 'blocked'}</span>
          <span>JUnit · {view.report ? 'saved' : 'absent'}</span>
        </div>
      </figure>;
  }
}
