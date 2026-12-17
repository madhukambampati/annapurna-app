import type { CommandPlan, Goal } from '../commands/plan';
import { grammars } from '../shared/commandHelp';
import { DEBUG_LOG, diskPct, LINUX_SIM, type LinuxWorld } from './linux';

// Command reference: GNU Coreutils (df, du, truncate) and the Linux service lesson's
// systemd manuals. The main simulator simplifies file listings, so also check
// whether a learner's command would actually show file sizes on Linux.
type LinuxGoal = Goal<LinuxWorld>;
const command = (argv: readonly string[]) => argv[0] === 'sudo' ? argv.slice(1) : argv;

const inspectLogs: LinuxGoal = {
  goal: 'Compare the sizes of individual files in /var/log/shop.',
  example: 'du -sh /var/log/shop/*',
  why: 'A log is a file of recorded events. Here * selects each file in the folder, s asks for a total per file and h makes the sizes easier to read.',
  effect: 'The failed write was to app.log, but debug.log is taking up 11.1 GB. The file that reports trouble can be different from the file filling the disk.',
  check: ({ after, argv, lines }) => {
    if (after.debugDeleted || !after.debugGb) return 'The file changed before you measured it. Undo the change so you can compare the original sizes.';
    const [tool, ...args] = command(argv);
    if (tool === 'du' && args.some(arg => /^\/var\/log\/shop\/?$/.test(arg))) {
      return 'Measuring the folder itself can hide individual file sizes. Select all the files inside it.';
    }
    if (tool === 'ls' && args.some(arg => arg.startsWith('/var/log/shop')) && !args.some(arg => arg.startsWith('-') && arg.includes('l'))) {
      return 'Request a long listing to see sizes alongside names.';
    }
    if (lines.some(line => line.endsWith('app.log')) && lines.some(line => line.endsWith('debug.log'))) {
      return true;
    }
    return lines.some(line => line.endsWith('/var/log/shop'))
      ? 'That gives the total for the shop folder. Look one level deeper to compare the files.'
      : 'Look for two file sizes side by side. The overall disk usage cannot identify the larger file.';
  },
};

const reclaim: LinuxGoal = {
  goal: 'Empty the original debug log in place. Keep the file itself.',
  example: `truncate -s 0 ${DEBUG_LOG}`,
  why: 'The team has a backup in this scenario. The size option sets the original file to zero bytes and destroys its contents. Preserve required records before any real cleanup.',
  effect: 'The disk now has room for writes. The service is still stopped because clearing storage alone cannot start a failed program.',
  check: ({ before, after, argv }) => {
    if (after.debugDeleted) return after.debugGb
      ? 'Another process still has the removed file open, so its space stays in use. Undo the removal and keep the file in place.'
      : 'The space is free but the original file is gone. Undo the removal to keep the file in place.';
    if (after.debugGb === 0 && command(argv).length !== 4) return 'Only the original debug log is approved for cleanup. Undo the change and specify just that file.';
    return (before.debugGb > 0 && after.debugGb === 0) || 'The debug log still occupies space. Reading it or checking disk use leaves its size unchanged.';
  },
};

const restore: LinuxGoal = {
  goal: 'Bring the shop-api service back up.',
  example: 'systemctl restart shop-api',
  why: 'Linux runs this program in the background as a service. Ask its service manager to launch it again now that it can write to disk.',
  effect: 'The service manager started shop-api. A successful start can print nothing, so check for evidence that the process started.',
  check: ({ before, after, argv }) => {
    if (after.shopApi !== 'active') return 'The shop-api service is still stopped. Check which service you acted on and whether your command only inspected it.';
    return (before.shopApi === 'failed' && command(argv).length === 3) || 'Undo the extra action and start just the shop service.';
  },
};

export const plan: CommandPlan<LinuxWorld> = {
  completions: [...grammars.linux.commands, ...grammars.linux.verbs.map(verb => 'systemctl ' + verb)],
  sim: LINUX_SIM,
  concept: 'The shop uses a background program called shop-api to handle orders. When that program cannot write a record to disk, it can stop. Find the cause before starting it again.',
  guided: {
    title: 'Restore the order service',
    brief: 'The shop stopped accepting orders. Your team has already archived the debug log on this simulated server.',
    steps: [
      {
        goal: 'Read the shop-api event log and find the failed write.',
        example: 'journalctl -u shop-api',
        why: 'The system journal records events from many services. The -u option selects one service so you can see what happened just before it stopped.',
        effect: 'ENOSPC means the write failed for lack of space. You can check disk usage with df -h. Next, find which file takes the most space.',
        check: ({ lines }) => lines.some(line => line.includes('ENOSPC'))
          || 'Look for the original error in the service log. The last line alone only reports that the service failed.',
      },
      inspectLogs,
      reclaim,
      restore,
      {
        goal: 'Check whether shop-api is currently running.',
        example: 'systemctl status shop-api',
        why: 'A log records past events. The service manager can also report the current state of a program.',
        effect: 'The active (running) line confirms a live process. On a real system, you would also test that the shop can accept an order.',
        check: ({ after, lines }) => (after.shopApi === 'active' && lines[0]?.includes('shop-api.service') && lines.some(line => line.includes('active (running)')))
          || 'Look for the current state of shop-api. A past start message or a running log collector cannot confirm its current state.',
      },
    ],
    takeaway: 'Find the failed write, identify the large file, reclaim space and verify the service. Limit future log growth by regularly rotating and archiving old logs.',
  },
  challenge: {
    title: 'Investigate a storage alert',
    brief: 'A fresh server reports a failed shop-api write to /var/log/shop/app.log. The team archived the debug log. Restore service and find the start event for your handover.',
    steps: [
      {
        goal: 'Check the percentage of storage used on the root disk (/).',
        example: 'df -h',
        why: 'A filesystem groups files on disk. Its usage report shows how much room is available for new data.',
        effect: 'The root disk is almost full. Compare individual log sizes to find what is occupying the space.',
        check: ({ after, argv, lines }) => diskPct(after) < 98
          ? 'The disk has already been cleared. Undo the cleanup to measure its original use.'
          : (lines.some(line => line.endsWith('% /')) && command(argv).slice(1).every(arg => arg === '-h' || arg === '/')) || 'Check the disk containing /. Memory usage and the size of a folder are different measurements.',
      },
      inspectLogs,
      reclaim,
      restore,
      {
        goal: 'Find the new shop-api start event in the service log.',
        example: 'journalctl -u shop-api -n 1',
        why: 'The journal provides a timestamp for the incident record. The most recent event here is the service start.',
        effect: 'The new start event follows the earlier failure. Its timestamp tells the next person on call when the service came back up.',
        check: ({ after, lines }) => (after.shopApi === 'active' && lines.some(line => line.includes('Started shop-api.service')))
          || 'For the handover, look for a recorded start event with a timestamp. A current state check alone does not show that event.',
      },
    ],
    takeaway: 'Your report can now connect the nearly full disk to the failed write and document when shop-api restarted.',
  },
};
