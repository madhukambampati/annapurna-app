import type { Lab } from '../../data/labs';
import { evaluationSession } from './session';
import { TerminalLab } from '../shared/TerminalLab';
import { CASES, EVAL_SIM, metrics, type EvalWorld } from './evaluation';

function Panel(w: EvalWorld) {
  const m = metrics(w.topK);
  return (
    <>
      <p className="deploy-line" data-testid="eval-run">
        Current run: <strong>top-k {w.topK}</strong>
        {w.events.includes(`run:${w.topK}`) && (
          <>
            {' '}
            · retrieval hit rate {m.retrievalHitRate.hits}/{m.retrievalHitRate.total} · correct answers {m.correct.n}/{m.correct.total}
          </>
        )}
      </p>
      <table className="status-table" data-testid="eval-grades">
        <caption className="visually-hidden">Your grades for this run</caption>
        <thead>
          <tr>
            <th scope="col">Case</th>
            <th scope="col">Faithfulness</th>
            <th scope="col">Diagnosis</th>
          </tr>
        </thead>
        <tbody>
          {CASES.map((c) => {
            const f = w.faithful[`${w.topK}:${c.id}`];
            const d = w.diagnosis[`${w.topK}:${c.id}`];
            return (
              <tr key={c.id} data-case={c.id}>
                <th scope="row">
                  {c.id}. <span className="muted small">{c.question}</span>
                </th>
                <td>{f === undefined ? <span className="muted">—</span> : f ? 'faithful' : 'unfaithful'}</td>
                <td>{d ?? <span className="muted">—</span>}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="muted small">Your grades are compared with the reference only when you run eval report.</p>
    </>
  );
}

export default function EvalLab({ lab }: { lab: Lab }) {
  return <TerminalLab snapshot={evaluationSession} lab={lab} sim={EVAL_SIM} panel={Panel} panelTitle="Evaluation run" />;
}
