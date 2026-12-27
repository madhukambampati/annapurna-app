/** Only these labs have separate, assessed command exercises. No simulation code on the index. */
export const COMMAND_LABS = ['linux-server', 'git', 'docker', 'kubernetes-cluster', 'database'] as const;
export type CommandLab = typeof COMMAND_LABS[number];
export const hasCommandPractice = (id: string): id is CommandLab => COMMAND_LABS.some(lab => lab === id);
export type ManualMode = 'guided' | 'challenge';
export type PracticeMode = 'watch' | ManualMode;
export const MODES = { watch: 'Watch', guided: 'Guided practice', challenge: 'Challenge', full: 'Full lab' } as const;

export function practiceMode(hash: string): PracticeMode | undefined {
  if (hash === '#guided') return 'guided';
  if (hash === '#challenge') return 'challenge';
  if (hash === '#watch') return 'watch';
}

const COMMAND_LESSONS: Record<CommandLab, { action: string; lessons: string[] }> = {
  'linux-server': { action: 'Restore a Linux service', lessons: ['linux-services-logs', 'linux-resource-troubleshooting'] },
  git: { action: 'Create a branch and commit a change', lessons: ['git-branches-merging'] },
  docker: { action: 'Publish a Docker port', lessons: ['docker-image-vs-container', 'docker-volumes-networking'] },
  'kubernetes-cluster': { action: 'Scale a Kubernetes deployment', lessons: ['pods-deployments', 'kubernetes-node-failure'] },
  database: { action: 'Index an SQL lookup', lessons: ['sql-indexes-query-plans'] },
};

// First-time learners can practise the lesson without starting a different lab
// or modifying that lab's saved workspace.
export function commandPracticeFor(lesson: string): { id: CommandLab; action: string; inline?: 'commit' | 'join' } | undefined {
  if (lesson === 'git-commits-history') return { id: 'git', action: 'Stage and commit a Git change', inline: 'commit' };
  if (lesson === 'sql-tables-joins') return { id: 'database', action: 'Match customers to orders', inline: 'join' };
  const id = COMMAND_LABS.find(lab => COMMAND_LESSONS[lab].lessons.includes(lesson));
  return id ? { id, action: COMMAND_LESSONS[id].action } : undefined;
}
