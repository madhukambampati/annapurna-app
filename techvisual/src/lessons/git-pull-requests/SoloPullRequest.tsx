import { choice, integer, shape, str, useSimState, where } from '../../lesson-kit/simDraft';
import { Link } from 'react-router-dom';
import type { TextFn } from '../../lesson-kit/text';

type Proposal = {
  draft: string;
  pushed: string;
  commits: number;
  stage: 'open' | 'approved' | 'merged';
};
type Action = { type: 'edit'; value: string } | { type: 'push' | 'request' | 'merge' | 'reset' };

const initial: Proposal = { draft: 'redy', pushed: 'redy', commits: 1, stage: 'open' };

function checks(p: Proposal) {
  const changed = p.draft !== p.pushed;
  const passed = p.pushed === 'ready';
  return {
    passed,
    changed,
    canPush: changed && p.draft.trim().length > 0 && p.stage !== 'merged',
    canRequest: !changed && passed && p.stage === 'open',
    canMerge: !changed && passed && p.stage === 'approved',
  };
}

// This practice repository requires fresh approval after every new commit.
function update(p: Proposal, action: Action): Proposal {
  if (action.type === 'reset') return initial;
  if (p.stage === 'merged') return p;
  const gate = checks(p);
  if (action.type === 'edit') return { ...p, draft: action.value.slice(0, 24) };
  if (action.type === 'push' && gate.canPush) {
    return { ...p, pushed: p.draft, commits: p.commits + 1, stage: 'open' };
  }
  if (action.type === 'request' && gate.canRequest) return { ...p, stage: 'approved' };
  if (action.type === 'merge' && gate.canMerge) return { ...p, stage: 'merged' };
  return p;
}

const validProposal = where(shape<Proposal>({
  draft: str(24), pushed: str(24), commits: integer(1), stage: choice('open', 'approved', 'merged'),
}), (p) => p.stage === 'open' || (p.pushed === 'ready' && (p.stage !== 'merged' || p.draft === p.pushed)));

export function SoloPullRequest({ text }: { text: TextFn }) {
  const [pr, setPr] = useSimState('pr', initial, validProposal);
  const dispatch = (action: Action) => setPr((previous) => update(previous, action));
  const gate = checks(pr);
  const merged = pr.stage === 'merged';
  const status = merged ? 'merged' : gate.changed ? (gate.canPush ? 'edited' : 'empty')
    : !gate.passed ? 'failed' : gate.canRequest ? 'waiting' : 'approved';
  const tone = status === 'failed' ? 'overloaded' : merged || gate.canMerge ? 'ok' : 'busy';
  return (
    <section className="panel" id="solo-pull-request" tabIndex={-1} aria-labelledby="solo-pr-title">
      <h3 id="solo-pr-title">{text('solo.title')}</h3>
      <p>{text('solo.intro')}</p>
      <dl className="model-metrics">
        <div className="model-metric"><dt>{text('solo.main')}</dt><dd>{merged ? pr.pushed : 'draft'}</dd></div>
        <div className="model-metric"><dt>{text('solo.branch', { count: pr.commits })}</dt><dd>{pr.pushed}</dd></div>
        <div className="model-metric"><dt>{text('solo.check')}</dt><dd>{text(gate.passed ? 'solo.pass' : 'solo.fail')}</dd></div>
        <div className="model-metric"><dt>{text('solo.review')}</dt><dd>{text(pr.stage === 'open' ? 'solo.pending' : 'solo.accepted')}</dd></div>
      </dl>
      <div className="field">
        <label htmlFor="review-note">{text('solo.file')}</label>
        <input id="review-note" size={12} value={pr.draft} maxLength={24} autoComplete="off" autoCapitalize="none" spellCheck={false}
          disabled={merged} onChange={e => dispatch({ type: 'edit', value: e.target.value })} />
      </div>
      <div className="button-row">
        <button type="button" className="btn" disabled={!gate.canPush} onClick={() => dispatch({ type: 'push' })}>{text('solo.push')}</button>
        <button type="button" className="btn" disabled={!gate.canRequest} onClick={() => dispatch({ type: 'request' })}>{text('solo.request')}</button>
        <button type="button" className="btn btn--primary" disabled={!gate.canMerge} onClick={() => dispatch({ type: 'merge' })}>{text('solo.merge')}</button>
        <button type="button" className="btn btn--quiet" onClick={() => dispatch({ type: 'reset' })}>{text('solo.reset')}</button>
      </div>
      <p role="status" className={`status-line status-line--${tone}`}>{text('solo.status.' + status, { count: pr.commits })}</p>
      {merged && <p><Link to="#assignment">{text('solo.assignment')}</Link></p>}
    </section>
  );
}
