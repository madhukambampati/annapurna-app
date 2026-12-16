import { CommandWorkspace, type CommandLabProps } from '../commands/CommandWorkspace';
import CommandScene from './CommandScene';
import { plan } from './commandPlan';
import { StatusRows } from '../shared/StatusRows';
import { TerminalLab } from '../shared/TerminalLab';
import { ancestors, BAD, GIT_SIM, PRICE_BOTH, type GitWorld } from './git';
import { gitSnapshot } from './snapshot';

const snapshot = gitSnapshot();

function Panel(w: GitWorld) {
  const mainFiles = w.commits[w.branches.main!]!.files;
  const originMain = w.origin.main!;
  const reverted = ancestors(w, originMain).has(BAD) && w.commits[originMain]!.files['config.py']!.includes('"GBP"');
  return (
    <>
      <p className="deploy-line" data-testid="git-head">
        On branch <strong>{w.head}</strong>
        {w.merging && <span className="badge badge--warn"> Merging {w.merging.branch}: {w.merging.conflicts.length ? `${w.merging.conflicts.length} conflict` : 'ready to commit'}</span>}
      </p>
      <StatusRows
        testId="git-status"
        caption="Repository state"
        rows={[
          { label: 'Branches', value: Object.entries(w.branches).map(([b, h]) => `${b} @ ${h}`).join(' · '), good: null },
          { label: 'main has the discount and the tax', value: mainFiles['price.py'] === PRICE_BOTH ? 'yes' : 'not yet', good: mainFiles['price.py'] === PRICE_BOTH },
          { label: 'origin/main currency setting', value: reverted ? 'GBP (bad commit reverted and pushed)' : w.commits[originMain]!.files['config.py']!.includes('XXX') ? 'XXX (bad test commit is live)' : 'GBP', good: !w.commits[originMain]!.files['config.py']!.includes('XXX') },
        ]}
      />
      <p className="small muted">This browser keeps your simulated repository and recent terminal history between visits. Progress exports omit both. Use sample text only. Reset clears the local workspace.</p>
    </>
  );
}

export default function GitLab({ lab, mode }: CommandLabProps) {
  return <CommandWorkspace id="git" plan={plan} Scene={CommandScene} mode={mode}>
    <TerminalLab snapshot={snapshot} lab={lab} sim={GIT_SIM} panel={Panel} panelTitle="Repository ~/shop" />
  </CommandWorkspace>;
}
