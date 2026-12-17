import type { Lab } from '../../data/labs';
import { apiSession } from './session';
import { TerminalLab } from '../shared/TerminalLab';
import { API_SIM, BUGS, type ApiWorld, type BugId } from './shopApi';

function Panel(w: ApiWorld) {
  return (
    <>
      <p className="small muted">Use only the sample <code>test-token</code>. This browser saves recent commands and responses. Never paste real credentials or personal data.</p>
      <h3>Last response</h3>
      {w.last ? (
        <div data-testid="api-last">
          <p>
            <code>
              {w.last.method} {w.last.path}
            </code>{' '}
            <span className={`badge ${w.last.res.status < 400 ? 'badge--ok' : 'badge--warn'}`}>{w.last.res.status}</span>
          </p>
          {w.last.res.status !== 204 && <pre className="api-body">{JSON.stringify(w.last.res.body, null, 2)}</pre>}
        </div>
      ) : (
        <p className="muted">No request sent yet.</p>
      )}
      <h3>
        Bug reports <span className="muted">({w.found.length} of {Object.keys(BUGS).length})</span>
      </h3>
      {w.found.length === 0 ? (
        <p className="muted">None yet. A bug is recorded when an assertion that states the correct behaviour fails.</p>
      ) : (
        <ul data-testid="api-bugs">
          {w.found.map((b: BugId) => (
            <li key={b}>{BUGS[b]}</li>
          ))}
        </ul>
      )}
      <p className="muted small">Passing assertions so far: {w.passes.length}</p>
    </>
  );
}

export default function ApiLab({ lab }: { lab: Lab }) {
  return <TerminalLab snapshot={apiSession} lab={lab} sim={API_SIM} panel={Panel} panelTitle="Shop API" />;
}
