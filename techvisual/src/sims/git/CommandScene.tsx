import type { GitWorld } from './git';
import '../../styles/command-git.css';

export default function CommandScene({ world }: { world: GitWorld }) {
  const tip = world.commits[world.branches[world.head]!]!;
  const file = 'README.md';
  const versions = [
    { label: 'Editor', text: world.work[file]!, changed: world.work[file] !== world.index[file] },
    { label: 'Staging', text: world.index[file]!, changed: world.index[file] !== tip.files[file] },
    { label: 'Commit', text: tip.files[file]!, changed: tip.files[file] !== world.commits[world.branches.main!]!.files[file] },
  ];
  const [edited, staged] = versions.map(v => v.changed);
  return (
    <figure className="git-copies">
      <figcaption>
        <svg width="18" height="20" viewBox="0 0 18 20" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <path d="M4 5v10m10-8c0 6-10 3-10 8"/>
          <circle cx="4" cy="3" r="2"/><circle cx="14" cy="5" r="2"/><circle cx="4" cy="17" r="2"/>
        </svg>
        <strong><span className="visually-hidden">Current branch </span>{world.head}</strong>
        <code><span className="visually-hidden">Latest commit </span>{tip.hash}</code>
      </figcaption>
      <div className="git-copies__caption">README.md · Last line and number</div>
      <dl>
        {versions.map(({ label, text, changed }) => {
          const lines = text.split('\n');
          const last = lines.at(-1)!;
          return (
            <div key={label} className={changed ? 'git-copies__update' : undefined}>
              <dt>{label}</dt>
              <dd key={text}>
                <span>{lines.length}<span className="visually-hidden"> lines</span></span>
                <span>{last.length > 45 ? last.slice(0, 44) + '…' : last}</span>
              </dd>
            </div>
          );
        })}
      </dl>
      <div className="git-copies__status">
        {edited && staged ? 'Staged change + newer edit' : edited ? 'Unstaged edit' : staged ? 'Change staged' : 'All three copies match'}
      </div>
    </figure>
  );
}
