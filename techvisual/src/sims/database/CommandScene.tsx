import '../../styles/command-database.css';
import { CUSTOMER_COUNT, ORDER_COUNT, type DbWorld } from './sql';

const bars = 40;
const count = (value: number) => value.toLocaleString('en');

export default function CommandScene({ world }: { world: DbWorld }) {
  const scan = world.last;
  const table = scan?.query.table ?? 'orders';
  const total = table === 'orders' ? ORDER_COUNT : CUSTOMER_COUNT;
  const perBar = total / bars;
  const filled = scan ? Math.ceil(scan.examined / perBar) : 0;
  const added = world.indexes.filter(ix => !ix.builtIn).length;
  return (
    <figure className="sql-scene" aria-label="Simulated database scan">
      <figcaption>
        <strong>{table} · {count(total)} rows</strong>
        <span>{!scan ? 'No query yet' : scan.kind === 'index' ? 'Index scan' : scan.examined < total ? 'Sequential scan' : 'Full scan'}</span>
      </figcaption>
      <svg viewBox="0 0 240 20" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        {Array.from({ length: bars }, (_, i) => (
          <rect key={i} x={6 * i} y="0" width="4.5" height="20" rx="1" className={i < filled ? 'sql-scene__read' : undefined} />
        ))}
      </svg>
      <span>Each bar covers up to {count(perBar)} rows examined.</span>
      <dl>
        <div><dt>Examined</dt><dd>{scan ? count(scan.examined) : '—'}</dd></div>
        <div><dt>Rows returned</dt><dd>{scan ? count(scan.returned) : '—'}</dd></div>
        <div><dt>Indexes added</dt><dd>{added}</dd></div>
      </dl>
      <span>{!scan ? 'Waiting for a lookup' : scan.mode === 'explain' ? 'Estimated plan' : 'Last query'} · Simulated counts</span>
    </figure>
  );
}
