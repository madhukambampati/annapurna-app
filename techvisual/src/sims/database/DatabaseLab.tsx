import { databaseSession } from './session';
import { CommandWorkspace, type CommandLabProps } from '../commands/CommandWorkspace';
import CommandScene from './CommandScene';
import { plan } from './commandPlan';
import { TerminalLab } from '../shared/TerminalLab';
import { DB_SIM, tables, type DbWorld } from './sql';

function Panel(w: DbWorld) {
  const total = tables()[w.last?.query.table ?? 'orders']!.rows.length;
  return (
    <>
      <h3>Indexes</h3>
      <ul data-testid="db-indexes">
        {w.indexes.map((i) => (
          <li key={i.name}>
            <code>{i.name}</code> on {i.table} ({i.columns.join(', ')}){i.builtIn && <span className="muted"> · primary key</span>}
          </li>
        ))}
      </ul>
      <h3>Last query</h3>
      {w.last ? (
        <div data-testid="db-last" data-plan={w.last.kind}>
          <p>
            <code className="db-sql">{w.last.sql}</code>
          </p>
          <p>
            <span className={`badge ${w.last.kind === 'index' ? 'badge--ok' : 'badge--warn'}`}>{w.last.kind === 'index' ? `Index scan (${w.last.index})` : 'Sequential scan'}</span>
          </p>
          <p className="db-meter" aria-hidden="true">
            <span style={{ width: `${Math.ceil((w.last.examined / total) * 100)}%` }} />
          </p>
          <p>
            {w.last.mode === 'explain' ? 'Estimated rows examined' : 'Rows examined'} <strong>{w.last.examined.toLocaleString('en')}</strong> · Rows returned {w.last.returned.toLocaleString('en')} · about {w.last.ms.toFixed(2)} ms (simulated)
          </p>
        </div>
      ) : (
        <p className="muted">Run a query to see its plan summarised here.</p>
      )}
    </>
  );
}

export default function DatabaseLab({ lab, mode }: CommandLabProps) {
  return <CommandWorkspace id="database" plan={plan} Scene={CommandScene} mode={mode}>
    <TerminalLab snapshot={databaseSession} lab={lab} sim={DB_SIM} panel={Panel} panelTitle="Database shop" />
  </CommandWorkspace>;
}
