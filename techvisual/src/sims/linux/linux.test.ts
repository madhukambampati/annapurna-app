import { describe, expect, it } from 'vitest';
import { script } from '../shared/labSim';
import { diskPct, LINUX_SIM } from './linux';

const run = (lines: string[]) => script(LINUX_SIM, lines);
const passed = (lines: string[]) => {
  const { world, out } = run(lines);
  return { done: Object.entries(LINUX_SIM.checks).filter(([, c]) => c(world, lines)).map(([k]) => k), world, out };
};

describe('linux server simulation', () => {
  it('shows the simulated working directory and lists its contents without earning task credit', () => {
    const { out, done } = passed(['pwd', 'ls', 'ls /home/ops']);
    expect(out).toEqual(['/home/ops', 'notes.txt', 'notes.txt']);
    expect(done).toEqual([]);
    expect(run(['help']).out.join('\n')).toContain('pwd');
    expect(LINUX_SIM.run(LINUX_SIM.initial(), ['pwd', 'extra']).error).toBe(true);
  });

  it('starts with a nearly full disk and a failed service', () => {
    const w = LINUX_SIM.initial();
    expect(diskPct(w)).toBeGreaterThanOrEqual(98);
    expect(w.shopApi).toBe('failed');
  });

  it('rm on a file that is still open does not free space until the holder restarts', () => {
    let r = run(['rm /var/log/shop/debug.log', 'df -h']);
    expect(diskPct(r.world)).toBeGreaterThanOrEqual(98);
    expect(run(['rm /var/log/shop/debug.log', 'lsof +L1']).out.join('\n')).toContain('(deleted)');
    r = run(['rm /var/log/shop/debug.log', 'systemctl restart log-shipper']);
    expect(diskPct(r.world)).toBeLessThan(80);
  });

  it('the service cannot restart while the disk is full', () => {
    expect(run(['systemctl restart shop-api']).world.shopApi).toBe('failed');
    expect(run(['truncate -s 0 /var/log/shop/debug.log', 'systemctl restart shop-api']).world.shopApi).toBe('active');
  });

  it.each(['systemctl restart shop-api', 'sudo systemctl start shop-api.service'])('credits %s as soon as the API runs, even without the optional journal check', start => {
    const freeSpace = 'truncate -s 0 /var/log/shop/debug.log';
    expect(passed([start]).done).not.toContain('service');
    expect(passed(['journalctl -u shop-api', freeSpace]).done).not.toContain('service');
    expect(passed([freeSpace, start]).done).toContain('service');
    expect(run([freeSpace, start, 'journalctl -u shop-api -n 1']).out).toEqual([
      expect.stringContaining('Started shop-api.service'),
    ]);
  });

  it('requires trying SIGTERM on the stuck process before forcing it to stop', () => {
    for (const signal of ['-9', '-KILL', '-SIGKILL']) {
      const { world, out } = run([`kill ${signal} 2417`]);
      expect(out.join('\n')).toContain('requires trying SIGTERM first');
      expect(world.procs.some((p) => p.pid === 2417)).toBe(true);
      expect(LINUX_SIM.checks.cpu!(world, [])).toBe(false);
    }
    const unknown = run(['kill -FOO 2417', 'kill -9 2417']);
    expect(LINUX_SIM.checks.cpu!(unknown.world, [])).toBe(false);
    expect(LINUX_SIM.checks.cpu!(run(['kill -15 2417', 'kill -9 2417']).world, [])).toBe(true);
    expect(run(['kill 2417']).world.procs.some((p) => p.pid === 2417)).toBe(true);
    expect(run(['kill 2417', 'kill -9 2417']).world.procs.some((p) => p.pid === 2417)).toBe(false);
  });

  it('refuses dangerous commands', () => {
    expect(run(['chmod 777 /opt/backup.sh']).world.backupExec).toBe(false);
    expect(run(['rm -rf /']).out.join(' ')).toContain('refusing');
    expect(run(['kill -9 1']).out.join(' ')).toContain('refusing');
  });

  it('a full walkthrough completes every task', () => {
    const { done } = passed([
      'df -h', 'du -sh /var/log/*', 'du -sh /var/log/shop/*', 'truncate -s 0 /var/log/shop/debug.log',
      'journalctl -u shop-api', 'sudo systemctl restart shop-api', 'top', 'kill 2417', 'kill -9 2417',
      '/opt/backup.sh', 'chmod +x /opt/backup.sh', '/opt/backup.sh',
    ]);
    expect(done.sort()).toEqual(Object.keys(LINUX_SIM.checks).sort());
  });
});

it.each(['df --bogus', 'sudo du -sh --bogus /var/log/*', 'ls -Z /opt', 'ps --bogus', 'top --bogus', 'rm --bogus /var/log/shop/debug.log', 'systemctl restart shop-api --bogus', 'journalctl -u shop-api --bogus'])('rejects %s before changing state or awarding credit', line => {
  const result = run([line]);
  expect(result.world).toEqual(LINUX_SIM.initial());
  expect(result.out.join(' ')).toMatch(/unsupported|unknown|unrecognized/i);
});

it('requires root disk usage and individual log sizes before awarding disk investigation credit', () => {
  for (const cmd of ['du -sh /var/log/*', 'du -sh /var/log/shop', 'ls /var/log/shop']) {
    expect(passed(['df -h', cmd]).done).not.toContain('disk');
  }
  for (const cmd of ['du -sh /var/log/shop/*', 'ls -lh /var/log/shop']) {
    expect(passed(['df -h /dev/shm', cmd]).done).not.toContain('disk');
    expect(passed(['df -h', cmd]).done).toContain('disk');
  }
  expect(run(['du -sh /var/log/shop']).out).toEqual(['11.2G\t/var/log/shop']);
});

it.each(['df -h garbage', 'du -sh /var/log/shop/* extra', 'ls /opt extra', 'truncate -s 0 other /var/log/shop/debug.log',
  'rm other /var/log/shop/debug.log', 'journalctl -u shop-api extra', 'systemctl status shop-api other', 'ps aux extra',
  'chmod +x extra /opt/backup.sh', 'top extra', 'lsof +L1 extra'])('rejects extra operands in %s', line => {
  const result = LINUX_SIM.run(LINUX_SIM.initial(), line.split(' '));
  expect(result.error).toBe(true);
  expect(result.world).toEqual(LINUX_SIM.initial());
});
