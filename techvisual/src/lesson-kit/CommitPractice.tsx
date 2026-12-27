import { useState } from 'react';
import { MAX_LINE_LENGTH, parseCommandLine } from '../platform/terminal/terminal';
import { GIT_SIM } from '../sims/git/git';

const file = 'README.md';
const edit = 'Run tests with pytest';

function start() {
  return GIT_SIM.run(GIT_SIM.initial(), ['append', file, edit]).world;
}

export default function CommitPractice({ onComplete }: { onComplete: () => void }) {
  const [repo, setRepo] = useState(start);
  const [line, setLine] = useState('');
  const [output, setOutput] = useState('');
  const staged = repo.index[file] === repo.work[file];
  const latest = repo.commits[repo.branches[repo.head]!]!;
  const saved = latest.files[file] === repo.work[file];

  function run() {
    const parsed = parseCommandLine(line);
    if (!parsed.ok) {
      setOutput(parsed.error === 'unterminated quote' ? 'Close the quote at the end of the message.' : parsed.error);
      return;
    }
    const [tool, action] = parsed.argv;
    if (tool !== 'git' || !action || !['add', 'commit', 'status', 'diff', 'log'].includes(action)) {
      setOutput('This exercise supports git add, git commit, git status, git diff and git log. You can work on the current branch.');
      return;
    }
    if (action === 'commit' && !staged) {
      setOutput('The edit is still only in your working file. Stage README.md with git add first so the snapshot includes your change.');
      return;
    }
    const result = GIT_SIM.run(repo, parsed.argv);
    if (result.error || result.help) {
      setOutput(result.lines.join('\n'));
      return;
    }
    setRepo(result.world);
    setLine('');
    const committed = result.world.commits[result.world.branches[result.world.head]!]!;
    if (action === 'commit' && !saved && committed.files[file] === result.world.work[file]) {
      setOutput('Practice complete. Git saved the staged snapshot locally. Nothing was sent to a server.\n' + result.lines.join('\n'));
      onComplete();
    } else if (action === 'add' && saved) {
      setOutput('Your edit is already saved. There are no new changes to stage.');
    } else if (action === 'add') {
      setOutput(result.world.index[file] === result.world.work[file]
        ? 'The new line is staged. A commit will save that version in history.'
        : 'That file has no new lines. Stage README.md, the file you edited.');
    } else {
      setOutput(result.lines.join('\n') || 'No differences to show. Try git status to check what is staged.');
    }
  }

  return <>
    <p>You added “{edit}” to <code>{file}</code>, the instructions for your team. A commit saves a snapshot of the files you prepared.</p>
    <ol>
      <li>Stage the edit with <code>git add README.md</code>. This prepares the file for the next snapshot.</li>
      <li>Save it with <code>git commit -m "Explain tests"</code>. The message in quotes can be your own.</li>
    </ol>
    <div className="table-wrap">
      <table>
        <caption>Where is the new line?</caption>
        <thead><tr><th scope="col">Working file</th><th scope="col">Staged copy</th><th scope="col">Last commit</th></tr></thead>
        <tbody><tr><td data-label="Working file">Present</td><td data-label="Staged copy">{staged ? 'Present' : 'Missing'}</td><td data-label="Last commit">{saved ? 'Present' : 'Missing'}</td></tr></tbody>
      </table>
    </div>
    <div className="field">
      <label htmlFor="git-first-command">Git command</label>
      <input id="git-first-command" size={1} value={line} autoComplete="off" spellCheck={false} autoCapitalize="off"
        maxLength={MAX_LINE_LENGTH} onChange={e => setLine(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing && line.trim()) run(); }} />
    </div>
    <button type="button" className="btn btn--primary" disabled={!line.trim()} onClick={run}>Run command</button>{' '}
    <button type="button" className="btn" onClick={() => { setRepo(start()); setLine(''); setOutput('Reset. The edit is back in your working file only.'); }}>Reset practice</button>
    <pre className="code-block" role="status">{output || 'Start with git add, or inspect your edit with git diff.'}</pre>
    {saved && <p>Check your saved message with <code>git log --oneline</code>.</p>}
  </>;
}
