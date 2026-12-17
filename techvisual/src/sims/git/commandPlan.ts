import type { CommandPlan, Goal } from '../commands/plan';
import { grammars } from '../shared/commandHelp';
import { GIT_SIM, type GitWorld } from './git';

// 2026-12-16 · Git references for branching and the index:
// https://git-scm.com/docs/git-switch · https://git-scm.com/docs/git-add
// https://git-scm.com/docs/git-diff · https://git-scm.com/docs/git-commit
const file = 'README.md';
const base = GIT_SIM.initial();
const original = base.work[file]!;
const tests = 'Run tests with pytest';
const setup = 'Requires Python 3.12';
const draft = 'Draft setup notes';

function onBranch(w: GitWorld, branch: string) {
  if (w.branches.main !== base.branches.main) return 'The main branch moved. Undo the change to main before continuing.';
  if (w.head !== branch) return w.branches[branch]
    ? `The branch exists, but you are still on ${w.head}. Switch to ${branch} to work there.`
    : `You are on ${w.head}. Create the branch named ${branch} from main and switch to it.`;
  if (w.branches[branch] !== base.branches.main || w.merging) {
    return 'This branch needs to start at the same commit as main. Undo the detour or restart.';
  }
  return true;
}

function prepare(branch: string, line: string): Goal<GitWorld>[] {
  const target = `${original}\n${line}`;
  return [
    {
      goal: `Start on a new branch named ${branch} based on main.`,
      example: `git switch -c ${branch}`,
      why: 'A branch is a name pointing to a commit. The -c option creates a branch and switches you to it in one step.',
      effect: 'Both names point to the same commit. Your next commit will move only the active branch.',
      check: ({ after }) => onBranch(after, branch),
    },
    {
      goal: `Add exactly one line to README.md saying “${line}”.`,
      example: `append README.md "${line}"`,
      why: 'README.md contains instructions for teammates. In this lab, append stands in for a text editor. Use quotes to keep the whole line together.',
      effect: 'The editor now holds your new line. The staged copy and last commit still hold the original version.',
      check: ({ after }) => {
        const ready = onBranch(after, branch);
        if (ready !== true) return ready;
        if (after.work[file] !== target) return after.work[file] === original
          ? 'README.md still has its original contents. Edit that file in your working copy.'
          : 'Check the last line in the editor. Undo the extra or incorrect text and add the requested line once, with the same spelling.';
        return after.index[file] === original || 'This edit is already staged. Undo staging to see the working copy on its own.';
      },
    },
    {
      goal: 'Stage the README.md edit for the next commit.',
      example: 'git add README.md',
      why: 'Staging takes the current version of a file and puts it into the snapshot you plan to save.',
      effect: 'The editor and staging area now match. The last commit still lacks your line.',
      check: ({ after }) => {
        const ready = onBranch(after, branch);
        if (ready !== true) return ready;
        if (after.work[file] !== target) return 'The editor contents changed. Undo the extra edit before staging the approved line.';
        return after.index[file] === target || 'The staged copy of README.md still lacks your new line. Select this file for the next commit.';
      },
    },
  ];
}

function save(branch: string, line: string, message: string, keepDraft = false): Goal<GitWorld> {
  const target = `${original}\n${line}`;
  return {
    goal: keepDraft
      ? 'Commit just the approved edit with a message. Keep the draft in the editor.'
      : 'Commit the staged change with a message of your choice.',
    example: `git commit -m "${message}"`,
    why: 'Git records the staged snapshot. The message after -m tells teammates why you made the change.',
    effect: keepDraft
      ? 'The commit includes the approved instruction. Your draft remains an unstaged edit you can finish later.'
      : 'Your branch now points to a new commit with the test instructions. Main still points to the previous commit.',
    check: ({ before, after }) => {
      if (after.head !== branch || after.branches.main !== base.branches.main) return `Keep main unchanged and save on ${branch}.`;
      const saved = after.commits[after.branches[branch]!]!;
      if (saved.hash === before.branches[branch]) {
        if (keepDraft && after.index[file] !== target) return 'The staged copy includes the draft. Undo the most recent staging change.';
        return 'The branch still points to the previous commit. Record a new snapshot with a message.';
      }
      if (saved.files[file] !== target) return keepDraft
        ? 'The commit must contain only the approved line change. Undo it and compare the staged copy with the draft.'
        : 'The saved README.md is missing the intended edit. Undo and check the staged copy.';
      if (saved.parents.length !== 1 || saved.parents[0] !== base.branches.main ||
          Object.keys(base.work).some(name => name !== file && saved.files[name] !== base.work[name])) {
        return 'Keep the commit focused on README.md. Undo unrelated changes to the other files or branch history.';
      }
      if (!saved.msg.trim()) return 'A commit needs a message. Undo this commit and give it a short description.';
      return after.work[file] === (keepDraft ? `${target}\n${draft}` : target) ||
        'The file in the editor changed unexpectedly. Undo the extra change and check the last line.';
    },
  };
}

export const plan: CommandPlan<GitWorld> = {
  completions: [...grammars.git.commands, ...grammars.git.verbs.map(verb => 'git ' + verb)],
  sim: GIT_SIM,
  concept: 'Git keeps snapshots of a project called commits. You can edit a file, choose which version to save, and keep writing while the chosen version waits.',
  guided: {
    title: 'Share test instructions',
    brief: 'A new teammate needs to know how to run the tests. Prepare one change to the project guide while keeping the main branch untouched.',
    steps: [
      ...prepare('docs/tests', tests),
      {
        goal: 'Review the exact lines staged for the next commit.',
        example: 'git diff --staged',
        why: 'A diff compares two versions. The --staged option compares the staged copy with the last commit.',
        effect: 'The plus sign marks the new line your teammate will see in this commit.',
        check: ({ after, argv, lines }) => {
          const ready = onBranch(after, 'docs/tests');
          if (ready !== true) return ready;
          if (argv[0] !== 'git' || argv[1] !== 'diff') return 'Look for a comparison showing the exact added text, beyond the file name.';
          if (!argv.includes('--staged') && !argv.includes('--cached')) return 'A plain diff compares the editor with staging. Compare staging with the last commit instead.';
          return lines.includes(`+${tests}`) || 'The comparison is missing the test instruction. Check the staged version of README.md.';
        },
      },
      save('docs/tests', tests, 'Document how to run tests'),
    ],
    takeaway: 'Editing, staging and committing are three separate actions. A commit records the staged version on the current branch.',
  },
  challenge: {
    title: 'Keep a draft out of a commit',
    brief: 'Your team approved the Python requirement. A second line is still a draft. Save only the approved change on a separate branch and keep both edits on your machine.',
    steps: [
      ...prepare('docs/setup', setup),
      {
        goal: `Add one more line saying “${draft}” to README.md. Leave the staged copy alone.`,
        example: `append README.md "${draft}"`,
        why: 'The editor can change after staging. Keep the draft for a future review.',
        effect: 'The editor contains two new lines, while staging still has only the approved one.',
        check: ({ after }) => {
          const ready = onBranch(after, 'docs/setup');
          if (ready !== true) return ready;
          if (after.index[file] !== `${original}\n${setup}`) return 'The staged version changed. Restore the copy with just the approved instruction.';
          return after.work[file] === `${original}\n${setup}\n${draft}` || 'Keep the approved line and add the exact draft line once in the editor.';
        },
      },
      save('docs/setup', setup, 'Document the Python requirement', true),
    ],
    takeaway: 'The same file can have staged and unstaged changes at once. A later edit stays out of a normal commit until you stage it too.',
  },
};
