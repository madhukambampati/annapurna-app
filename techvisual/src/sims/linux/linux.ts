/**
 * Linux server lab: a small web server whose disk filled up. A debug log
 * fills /var, the API service failed because it could not write, a report
 * job is stuck at full CPU and a backup script is not executable. Everything
 * is deterministic: there are no timers, and output depends only on commands.
 */
import { parseArgs } from '../../platform/terminal/terminal';
import { fail, has, note, ok, unknownCommand } from '../shared/kit';
import { withCommandHelp } from '../shared/commandHelp';
import type { LabSim, LabStep } from '../shared/labSim';

export const DISK_GB = 20;
const BASE_GB = 8.6;
export const DEBUG_LOG = '/var/log/shop/debug.log';
const BACKUP = '/opt/backup.sh';

export interface Proc {
  pid: number;
  user: string;
  cpu: number;
  mem: number;
  cmd: string;
  /** Ignores SIGTERM (stuck in a loop that never checks for it). */
  stuck?: boolean;
}

export interface LinuxWorld {
  /** Size of the debug log in GB (0 after truncation). */
  debugGb: number;
  /** The log was removed with rm while log-shipper still holds it open. */
  debugDeleted: boolean;
  shopApi: 'failed' | 'active';
  procs: Proc[];
  backupExec: boolean;
  events: string[];
}

export const initialLinux = (): LinuxWorld => ({
  debugGb: 11.1,
  debugDeleted: false,
  shopApi: 'failed',
  procs: [
    { pid: 1, user: 'root', cpu: 0, mem: 0.1, cmd: '/sbin/init' },
    { pid: 612, user: 'root', cpu: 0.2, mem: 0.4, cmd: '/usr/sbin/sshd -D' },
    { pid: 804, user: 'syslog', cpu: 0.1, mem: 0.3, cmd: '/usr/sbin/rsyslogd -n' },
    { pid: 1290, user: 'shop', cpu: 0.6, mem: 1.2, cmd: '/usr/bin/log-shipper --follow /var/log/shop' },
    { pid: 2417, user: 'shop', cpu: 98.7, mem: 6.3, cmd: 'python3 /opt/report-gen.py --month all', stuck: true },
  ],
  backupExec: false,
  events: [],
});

export const usedGb = (w: LinuxWorld) => Math.round((BASE_GB + w.debugGb) * 10) / 10;
export const diskPct = (w: LinuxWorld) => Math.min(100, Math.round((usedGb(w) / DISK_GB) * 100));
export const cpuTotal = (w: LinuxWorld) => Math.round(w.procs.reduce((a, p) => a + p.cpu, 0) * 10) / 10;
const gb = (n: number) => `${n.toFixed(1)}G`;

function df(w: LinuxWorld): string[] {
  const used = usedGb(w);
  return [
    'Filesystem      Size  Used Avail Use% Mounted on',
    `/dev/nvme0n1p1   ${DISK_GB}G  ${gb(used).padStart(5)} ${gb(Math.max(0, DISK_GB - used)).padStart(5)} ${String(diskPct(w)).padStart(3)}% /`,
    'tmpfs           1.9G     0  1.9G   0% /dev/shm',
  ];
}

const DU: Record<string, [string, number | 'debug'][]> = {
  '/var': [['/var/cache', 0.4], ['/var/lib', 1.3], ['/var/log', 'debug']],
  '/var/log': [['/var/log/journal', 0.6], ['/var/log/nginx', 0.2], ['/var/log/shop', 'debug']],
  '/var/log/shop': [['/var/log/shop/app.log', 0.1], [DEBUG_LOG, 'debug']],
};

function du(w: LinuxWorld, argv: string[]): LabStep<LinuxWorld> {
  const target = argv.slice(1).filter((a) => !a.startsWith('-')).at(0) ?? '.';
  const dir = target.replace(/\/\*$/, '').replace(/\/$/, '') || '/';
  const rows = Object.hasOwn(DU, dir) ? DU[dir] : undefined;
  const debugInDu = w.debugDeleted ? 0 : w.debugGb;
  const size = (v: number | 'debug', path: string) => {
    if (v !== 'debug') return v;
    const extra = path === '/var/log' ? 0.9 : path === '/var/log/shop' ? 0.1 : 0;
    return debugInDu + extra;
  };
  if (!rows) {
    if (dir === '/') return ok(note(w, 'du'), ['0.9G\t/usr', `${gb(1.7 + debugInDu + 1.0)}\t/var`, '0.2G\t/home', 'Tip: look inside the biggest directory next, e.g. du -sh /var/*']);
    return fail(w, [`du: this lab only sizes /, /var, /var/log and /var/log/shop. Try du -sh /var/log/*`]);
  }
  let world = note(w, 'du');
  if (!target.endsWith('/*')) {
    const total = rows.reduce((sum, [path, amount]) => sum + size(amount, path), 0);
    return ok(world, [`${gb(total)}\t${dir}`]);
  }
  if (dir === '/var/log/shop' && !w.debugDeleted) world = note(world, 'compared-log-files');
  const lines = rows.filter(([path]) => path !== DEBUG_LOG || !w.debugDeleted)
    .map(([path, amount]) => `${gb(size(amount, path))}\t${path}`);
  return ok(world, lines);
}

function ls(w: LinuxWorld, argv: string[]): LabStep<LinuxWorld> {
  const target = argv.slice(1).find(a => !a.startsWith('-')) ?? '/home/ops';
  const long = argv.some(a => a === '-l' || a === '-lh' || a === '-hl');
  const human = argv.some(a => a === '-h' || a === '-lh' || a === '-hl');
  if (target === '/opt' || target === '/opt/' || target === BACKUP) {
    const backup = target === BACKUP ? BACKUP : 'backup.sh';
    const permissions = w.backupExec ? '-rwxr-xr-x' : '-rw-r--r--';
    const files = [long ? `${permissions} 1 root root 412 Dec  1 09:12 ${backup}` : backup];
    if (target !== BACKUP) files.push(long ? `-rwxr-xr-x 1 root root ${human ? '1.9K' : '1880'} Nov 20 16:40 report-gen.py` : 'report-gen.py');
    return ok(long && target === BACKUP ? note(w, 'ls-backup') : w, files);
  }
  if (['/var/log/shop', '/var/log/shop/', '/var/log/shop/*'].includes(target)) {
    if (!long) return ok(w, [w.debugDeleted ? 'app.log' : 'app.log  debug.log']);
    const lines = [`-rw-r--r-- 1 shop shop ${human ? '98M' : '98000000'} Dec  8 10:02 app.log`];
    const size = human && w.debugGb ? gb(w.debugGb) : String(Math.round(w.debugGb * 1e9));
    if (!w.debugDeleted) lines.push(`-rw-r--r-- 1 shop shop ${size} Dec  8 10:02 debug.log`);
    return ok(w.debugDeleted ? w : note(w, 'compared-log-files'), lines);
  }
  if (['/home/ops', '/home/ops/', '.', '~'].includes(target)) {
    return ok(w, [long ? '-rw-r--r-- 1 ops ops 128 Dec  8 09:12 notes.txt' : 'notes.txt']);
  }
  return fail(w, ['ls: this lab shows /opt, /var/log/shop and your home directory.']);
}

function top(w: LinuxWorld): string[] {
  const sorted = [...w.procs].sort((a, b) => b.cpu - a.cpu);
  return [
    `top - 10:04:12 up 41 days,  load average: ${(cpuTotal(w) / 50).toFixed(2)}, 1.71, 1.52`,
    `%Cpu(s): ${cpuTotal(w).toFixed(1)} us (2 CPUs, shown as % of one CPU per process)`,
    '    PID USER      %CPU %MEM COMMAND',
    ...sorted.map((p) => `${String(p.pid).padStart(7)} ${p.user.padEnd(9)} ${p.cpu.toFixed(1).padStart(4)} ${p.mem.toFixed(1).padStart(4)} ${p.cmd}`),
  ];
}

function kill(w: LinuxWorld, argv: string[]): LabStep<LinuxWorld> {
  const args = argv.slice(1);
  const signal = args.length === 2 ? args[0] : '-TERM';
  const force = signal === '-9' || signal === '-KILL' || signal === '-SIGKILL';
  if (args.length > 2 || (!force && signal !== '-15' && signal !== '-TERM' && signal !== '-SIGTERM') || !/^\d+$/.test(args.at(-1) ?? '')) {
    return fail(w, ['usage: kill [-TERM | -KILL] <pid>']);
  }
  const pid = Number(args.at(-1));
  const proc = w.procs.find((p) => p.pid === pid);
  if (!proc) return fail(w, [`kill: (${argv.at(-1)}) - No such process`]);
  if (pid === 1 || pid === 612) return fail(w, [`kill: refusing in this lab: PID ${pid} is ${proc.cmd}. Killing it would take the server down or lock you out.`]);
  if (pid === 1290 && !force) {
    return ok(note({ ...w, procs: w.procs.filter((p) => p.pid !== pid) }, 'killed-shipper'), ['(log-shipper stopped. systemd restarts it in this lab with systemctl restart log-shipper.)']);
  }
  if (proc.stuck) {
    if (!force) return ok(note(w, `term-ignored:${pid}`), [`(sent SIGTERM to ${pid}. Run top again: the process is still there, it does not handle SIGTERM.)`]);
    if (!has(w, `term-ignored:${pid}`)) return fail(w, [`kill: this lab requires trying SIGTERM first. Run kill ${pid} before using SIGKILL.`]);
  }
  const world = note({ ...w, procs: w.procs.filter((p) => p.pid !== pid) }, `killed:${pid}`);
  return ok(pid === 1290 ? note(world, 'killed-shipper') : world, []);
}

function systemctl(w: LinuxWorld, argv: string[]): LabStep<LinuxWorld> {
  const [action, unit] = [argv[1], argv[2]?.replace(/\.service$/, '')];
  if (unit === 'shop-api') {
    if (action === 'status') {
      const lines = w.shopApi === 'active'
        ? ['● shop-api.service - Shop API', '     Active: active (running) since Mon 2026-12-08 10:05:40 UTC', '   Main PID: 3120 (node)']
        : ['● shop-api.service - Shop API', '     Active: failed (Result: exit-code) since Mon 2026-12-08 09:58:03 UTC', '    Process: 2201 ExecStart=/usr/bin/node /srv/shop-api/server.js (code=exited, status=1/FAILURE)', 'Hint: journalctl -u shop-api shows why it stopped.'];
      return ok(note(w, 'status-api'), lines);
    }
    if (action === 'restart' || action === 'start') {
      if (diskPct(w) >= 98) return fail(note(w, 'restart-while-full'), ['Job for shop-api.service failed because the control process exited with error code.', 'See "systemctl status shop-api" and "journalctl -u shop-api" for details.']);
      return ok(note({ ...w, shopApi: 'active' }, 'api-restarted'), []);
    }
  }
  if (unit === 'log-shipper' && (action === 'restart' || action === 'start')) {
    const procs = [...w.procs.filter(p => !p.cmd.startsWith('/usr/bin/log-shipper')), { pid: 3301, user: 'shop', cpu: 0.6, mem: 1.2, cmd: '/usr/bin/log-shipper --follow /var/log/shop' }];
    // Restarting the process closes the deleted file, so the kernel frees its blocks.
    return ok(note({ ...w, procs, debugGb: w.debugDeleted ? 0 : w.debugGb }, 'shipper-restarted'), []);
  }
  if (unit === 'log-shipper' && action === 'status') return ok(w, ['● log-shipper.service - Ship shop logs', '     Active: active (running)']);
  return fail(w, ['usage in this lab: systemctl status|restart shop-api   or   systemctl restart log-shipper']);
}

function journal(w: LinuxWorld, argv: string[]): LabStep<LinuxWorld> {
  const { flags, positional } = parseArgs(argv.slice(1), ['u', 'n', 'unit']);
  if (positional.length || argv.length !== 1 + Object.keys(flags).length * 2 || (flags.u && flags.unit)) {
    return fail(w, ['usage in this lab: journalctl -u shop-api [-n 20]']);
  }
  const unit = String(flags.u ?? flags.unit ?? '').replace(/\.service$/, '');
  if (unit !== 'shop-api') return fail(w, ['usage in this lab: journalctl -u shop-api [-n 20]']);
  if (flags.n !== undefined && !/^\d+$/.test(String(flags.n))) return fail(w, ['journalctl: -n needs a non-negative line count']);
  const lines = [
    'Dec 08 09:57:51 web-1 node[2201]: GET /api/orders 200 41ms',
    'Dec 08 09:58:02 web-1 node[2201]: Error: ENOSPC: no space left on device, write \'/var/log/shop/app.log\'',
    'Dec 08 09:58:03 web-1 systemd[1]: shop-api.service: Main process exited, code=exited, status=1/FAILURE',
    'Dec 08 09:58:03 web-1 systemd[1]: shop-api.service: Failed with result \'exit-code\'.',
  ];
  if (w.shopApi === 'active') lines.push('Dec 08 10:05:40 web-1 systemd[1]: Started shop-api.service - Shop API.');
  return ok(note(w, 'journal'), flags.n === undefined ? lines : lines.slice(Math.max(0, lines.length - Number(flags.n))));
}

function lsof(w: LinuxWorld, argv: string[]): LabStep<LinuxWorld> {
  if (!argv.includes('+L1') && !argv.some((a) => a.includes('deleted'))) {
    return ok(w, ['lsof lists open files. Try lsof +L1 to list files that were deleted but are still open.']);
  }
  const shipper = w.procs.find((p) => p.cmd.startsWith('/usr/bin/log-shipper'));
  if (!w.debugDeleted || w.debugGb === 0 || !shipper) return ok(note(w, 'lsof'), ['(no deleted files are held open)']);
  return ok(note(w, 'lsof'), [
    'COMMAND     PID USER   FD   TYPE DEVICE    SIZE/OFF NLINK NAME',
    `log-shipp  ${shipper.pid} shop    4r   REG  259,1 ${Math.round(w.debugGb * 1e9)}     0 ${DEBUG_LOG} (deleted)`,
  ]);
}

const HELP = [
  'Supported commands (simulated):',
  '  pwd                        show the current directory (/home/ops)',
  '  ls                         list the files in your current directory',
  '  df -h                      disk usage per filesystem',
  '  du -sh <dir>/*             size of each entry (/, /var, /var/log, /var/log/shop)',
  '  ls -l [path]               show permissions and sizes in bytes. Use -lh for readable sizes.',
  '  top   or   ps aux          processes by CPU use',
  '  kill [-TERM | -KILL] <pid> send SIGTERM (default or -15) or SIGKILL (-9)',
  '  systemctl status|restart shop-api,  systemctl restart log-shipper',
  '  journalctl -u shop-api     the service log',
  '  truncate -s 0 <file>       empty a file in place',
  '  rm <file>                  delete a file',
  '  lsof +L1                   deleted files that are still open',
  '  chmod +x <file>            make a file executable',
  '  /opt/backup.sh             run the backup script',
  '  free -h, uptime            memory and load',
  'Every command runs as ops with sudo; "sudo" in front is accepted.',
];

// Only flags that have a meaning in this simulation may reach a command.
const supportedFlags = new Map<string, readonly string[]>([
  ['df', ['-h']], ['free', ['-h']], ['du', ['-sh', '-hs', '-s', '-h']],
  ['ls', ['-l', '-h', '-lh', '-hl']], ['journalctl', ['-u', '--unit', '-n']],
  ['truncate', ['-s']], ['rm', ['-f']],
  ['kill', ['-TERM', '-SIGTERM', '-15', '-9', '-KILL', '-SIGKILL']],
]);

export function runLinux(w0: LinuxWorld, argv0: string[]): LabStep<LinuxWorld> {
  if (argv0[0] === 'sudo' && argv0.length === 1) return fail(w0, ['usage: sudo <command>']);
  const argv = argv0[0] === 'sudo' ? argv0.slice(1) : argv0;
  const w = w0;
  const cmd = argv[0];
  if (argv.some(arg => !arg.trim())) return fail(w, ['A command argument is empty. Type help to check the syntax.']);
  if (cmd === 'rm' && argv.some(arg => arg === '--recursive' || /^-f*[rR][frR]*$/.test(arg))) {
    const root = argv.some(arg => /^\/+\*?$/.test(arg));
    return fail(w, [root
      ? 'rm: refusing to delete from /, the top of the file system. This asks to erase the server’s files and folders. Some systems block it, but never try it on a real machine. Nothing was deleted.'
      : 'rm: refusing recursive deletion. This would remove a folder and everything inside it. Inspect the files with ls -l first. Nothing was deleted.']);
  }
  const unsupported = argv.slice(1).find(arg => arg.startsWith('-') && !supportedFlags.get(cmd ?? '')?.includes(arg));
  if (unsupported) return fail(w, [cmd + ': refusing unsupported flag ' + unsupported + '. Type help for the supported syntax.']);
  const operands = argv.slice(1).filter(a => !a.startsWith('-'));
  if (cmd && ['help', 'free', 'uptime', 'top', 'htop', BACKUP, './backup.sh'].includes(cmd) && operands.length) {
    return fail(w, [cmd + ': unexpected argument. Type help for the supported syntax.']);
  }
  if (cmd && ['du', 'ls', 'rm', 'cat', 'less', 'tail', 'bash', 'sh'].includes(cmd) && operands.length > 1) {
    return fail(w, [cmd + ': this lab supports a single path at a time.']);
  }
  switch (cmd) {
    case undefined:
      return ok(w, []);
    case 'help':
      return ok(w, HELP);
    case 'pwd':
      return argv.length === 1 ? ok(w, ['/home/ops']) : fail(w, ['usage: pwd (no arguments in this lab)']);
    case 'df': {
      if (operands.length === 1 && operands[0] === '/dev/shm') return ok(w, df(w).filter((_, i) => i !== 1));
      if (operands.length && (operands.length !== 1 || operands[0] !== '/')) return fail(w, ['usage in this lab: df -h [/]']);
      let world = note(w, 'df');
      if (diskPct(w) >= 98) world = note(world, 'saw-full');
      return ok(world, df(w));
    }
    case 'du':
      return du(w, argv);
    case 'ls':
      return ls(w, argv);
    case 'top':
    case 'htop':
    case 'ps':
      if (cmd === 'ps' && argv.length > 1 && (argv.length !== 2 || argv[1] !== 'aux')) return fail(w, ['usage in this lab: ps aux']);
      return ok(note(w, 'top'), top(w));
    case 'kill':
    case 'pkill':
      if (cmd === 'pkill') return fail(w, ['pkill matches by name and can hit the wrong process. In this lab, find the PID with top and use kill <pid>.']);
      return kill(w, argv);
    case 'systemctl':
      return argv.length === 3 ? systemctl(w, argv) : fail(w, ['usage: systemctl status|restart <service>']);
    case 'journalctl':
      return journal(w, argv);
    case 'truncate': {
      const file = argv.at(-1);
      if (argv.length !== 4 || argv[1] !== '-s' || argv[2] !== '0') return fail(w, ['usage: truncate -s 0 <file>']);
      if (file !== DEBUG_LOG || w.debugDeleted) return fail(w, [`truncate: cannot open '${file}': No such file in this lab`]);
      return ok(note({ ...w, debugGb: 0 }, 'truncated'), []);
    }
    case 'rm': {
      const file = operands[0];
      if (!file) return fail(w, ['rm: missing file operand. Usage in this lab: rm <file>']);
      if (file === DEBUG_LOG && !w.debugDeleted) {
        const held = w.procs.some((p) => p.cmd.startsWith('/usr/bin/log-shipper'));
        return ok(note({ ...w, debugDeleted: true, debugGb: held ? w.debugGb : 0 }, 'rm-debug'), []);
      }
      if (file === '/' || file === '/var' || file === '/var/log') return fail(w, ['rm: refusing in this lab. Delete one file you have identified, never whole system directories.']);
      return fail(w, [`rm: cannot remove '${file}': only ${DEBUG_LOG} can be removed in this lab`]);
    }
    case 'lsof':
      if (argv.length > 2 || (argv[1] && argv[1] !== '+L1')) return fail(w, ['usage: lsof +L1']);
      return lsof(w, argv);
    case 'chmod': {
      const file = argv.at(-1);
      const mode = argv[1];
      if (argv.length !== 3) return fail(w, ['usage: chmod +x /opt/backup.sh']);
      if (file !== BACKUP) return fail(w, [`chmod: this lab only changes ${BACKUP}`]);
      if (mode === '777' || mode === 'a+rwx' || mode === 'o+w') return fail(w, ['chmod: refusing 777 or world-writable in this lab: anyone could change what the backup runs as root. Use chmod +x or chmod 755.']);
      if (mode === '+x' || mode === 'u+x' || mode === '755' || mode === '750' || mode === '700' || mode === 'a+x') return ok(note({ ...w, backupExec: true }, 'chmod'), []);
      return fail(w, ['usage: chmod +x /opt/backup.sh   (or chmod 755)']);
    }
    case BACKUP:
    case './backup.sh':
    case 'bash':
    case 'sh': {
      if (cmd === 'bash' || cmd === 'sh') {
        if (argv[1] !== BACKUP) return fail(w, [`${cmd}: this lab runs only ${BACKUP}`]);
        return ok(note(w, 'ran-with-bash'), ['Running the script through bash works without the execute bit, but cron, the Linux scheduler, calls /opt/backup.sh directly. Make the file executable so the nightly job works.']);
      }
      if (cmd === './backup.sh') return fail(w, ['bash: ./backup.sh: No such file or directory (you are in /home/ops; the script is /opt/backup.sh)']);
      if (!w.backupExec) return fail(note(w, 'denied'), [`bash: ${BACKUP}: Permission denied`]);
      if (diskPct(w) >= 98) return fail(w, ['backup.sh: tar: /var/backups/shop.tar.gz: Cannot write: No space left on device']);
      return ok(note(w, 'backup-ok'), ['backup.sh: archived /srv/shop-api to /var/backups/shop-2026-12-08.tar.gz (212M)', 'backup.sh: done']);
    }
    case 'free':
      return ok(w, ['               total        used        free      shared  buff/cache   available', 'Mem:           3.8Gi       1.6Gi       0.4Gi        12Mi       1.8Gi       2.0Gi', 'Swap:             0B          0B          0B']);
    case 'uptime':
      return ok(w, [` 10:04:12 up 41 days,  2 users,  load average: ${(cpuTotal(w) / 50).toFixed(2)}, 1.71, 1.52`]);
    case 'cat':
    case 'less':
    case 'tail':
      if (argv.at(-1) === BACKUP) return ok(w, ['#!/bin/bash', 'set -euo pipefail', 'tar -czf /var/backups/shop-$(date +%F).tar.gz /srv/shop-api', 'echo "backup.sh: done"']);
      if (argv.at(-1) === DEBUG_LOG) {
        if (w.debugDeleted) return fail(w, [`${cmd}: ${DEBUG_LOG}: No such file or directory`]);
        if (w.debugGb === 0) return ok(w, []);
        return ok(w, ['DEBUG 10:02:11 cache miss key=product:771 ...', 'DEBUG 10:02:11 cache miss key=product:772 ...', '(debug logging was left on after last week\'s incident)']);
      }
      return fail(w, [`${cmd}: this lab can show ${BACKUP} and ${DEBUG_LOG}`]);
    case 'cd':
      return fail(w, ['cd changes your current folder. This lab keeps you in /home/ops so the examples always start in the same place. A full path starts at / and works from any folder. Try ls -l /opt to see what is inside /opt.']);
    default:
      return fail(w, unknownCommand(cmd));
  }
}

export const LINUX_SIM: LabSim<LinuxWorld> = {
  initial: initialLinux,
  run: withCommandHelp('linux', runLinux),
  prompt: () => 'ops@web-1:~$',
  suggestions: () => ['df -h', 'du -sh /var/log/*', 'journalctl -u shop-api', 'top'],
  terminalLabel: 'Simulated Linux server terminal',
  banner: ['Simulated server web-1 (Ubuntu). Alert: "shop-api down" and "disk / above 95%". Type help for the commands.'],
  simplifications: [
    'The server has a fixed set of files, processes and services. Sizes and CPU numbers are set by the scenario, not measured.',
    'Processes do not change their CPU use over time, and nothing else writes to the disk while you work.',
    'In this lab log-shipper is the only process holding the debug log open. On a real server, lsof +L1 can show several.',
    'sudo never asks for a password, and you cannot break the server: dangerous commands are refused with an explanation.',
  ],
  checks: {
    disk: (w) => has(w, 'df') && has(w, 'compared-log-files'),
    'free-space': (w) => diskPct(w) < 80,
    service: (w) => w.shopApi === 'active',
    cpu: (w) => !w.procs.some((p) => p.pid === 2417),
    permissions: (w) => has(w, 'backup-ok'),
  },
};
