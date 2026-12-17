import { describe, expect, it } from 'vitest';
import { storage, STORAGE_KEYS } from '../../lib/storage';
import { emptyTerminal } from '../../platform/terminal/terminal';
import { networkSession } from './session';
import { LABS } from '../../data/labs';
import { script } from '../shared/labSim';
import { NETWORK_SIM, systemResolve, initialWorld } from './network';

const lab = LABS.find((l) => l.id === 'networking')!;
const run = (lines: string[]) => script(NETWORK_SIM, lines);

describe('networking lab simulation', () => {
  it('dig answers from DNS and ignores /etc/hosts', () => {
    const { out } = run(['dig api.shop.example.com']);
    expect(out.join('\n')).toContain('api.shop.example.com.\t300\tIN\tA\t203.0.113.20');
    expect(run(['dig +short www.shop.example.com']).out).toEqual(['shop.example.com.', '203.0.113.10']);
    expect(run(['dig nope.shop.example.com']).out.join('\n')).toContain('NXDOMAIN');
  });

  it('the system resolver reads /etc/hosts first', () => {
    expect(systemResolve(initialWorld(), 'api.shop.example.com')).toEqual({ ip: '198.51.100.7', source: 'hosts' });
    expect(run(['getent hosts api.shop.example.com']).out[0]).toMatch(/^198\.51\.100\.7/);
  });

  it('curl to the stale address times out, and -v shows the address', () => {
    const r = NETWORK_SIM.run(initialWorld(), ['curl', '-v', 'https://api.shop.example.com/health']);
    expect(r.error).toBe(true);
    expect(r.lines[0]).toBe('*   Trying 198.51.100.7:443...');
    expect(r.lines.at(-1)).toContain('(28)');
  });

  it('removing the hosts entry needs sudo and a narrow pattern', () => {
    expect(NETWORK_SIM.run(initialWorld(), ['sed', '-i', '/api.shop.example.com/d', '/etc/hosts']).error).toBe(true);
    expect(NETWORK_SIM.run(initialWorld(), ['sudo', 'sed', '-i', '/localhost/d', '/etc/hosts']).error).toBe(true);
    const { world } = run(["sudo sed -i '/api.shop.example.com/d' /etc/hosts"]);
    expect(world.hostsStale).toBe(false);
    expect(run(["sudo sed -i '/198.51.100.7/d' /etc/hosts"]).world.hostsStale).toBe(false);
  });

  it('after the hosts fix the firewall still blocks 443, but 80 redirects', () => {
    const fixed = run(["sudo sed -i '/api.shop.example.com/d' /etc/hosts"]).world;
    expect(NETWORK_SIM.run(fixed, ['nc', '-vz', 'api.shop.example.com', '443']).lines[0]).toContain('timed out');
    expect(NETWORK_SIM.run(fixed, ['nc', '-vz', 'api.shop.example.com', '80']).lines[0]).toContain('succeeded');
    expect(NETWORK_SIM.run(fixed, ['curl', '-I', 'http://api.shop.example.com/health']).lines[0]).toBe('HTTP/1.1 301 Moved Permanently');
  });

  it('on the server the service works locally and the firewall is the cause', () => {
    const { out, world } = run(['ssh api-server', 'ss -tlnp', 'curl -k https://localhost/health', 'ufw status', 'sudo ufw status']);
    const text = out.join('\n');
    expect(text).toContain('0.0.0.0:443');
    expect(text).toContain('{"status":"ok"');
    expect(text).toContain('You need to be root');
    expect(text).not.toContain('443/tcp');
    expect(world.host).toBe('api-server');
    expect(NETWORK_SIM.run(world, ['sudo', 'ufw', 'disable']).error).toBe(true);
    expect(NETWORK_SIM.run(world, ['sudo', 'ufw', 'allow', '3306']).error).toBe(true);
  });

  it('ping to the API fails even when the service is healthy', () => {
    const { world } = run(["sudo sed -i '/api.shop.example.com/d' /etc/hosts", 'ssh api-server', 'sudo ufw allow 443/tcp', 'exit']);
    expect(NETWORK_SIM.run(world, ['ping', '-c', '3', 'api.shop.example.com']).lines.at(-1)).toContain('100% packet loss');
    expect(NETWORK_SIM.run(world, ['curl', 'https://api.shop.example.com/health']).lines).toEqual(['{"status":"ok","version":"2.3.1"}']);
  });

  it('unknown commands fail clearly', () => {
    expect(NETWORK_SIM.run(initialWorld(), ['rm', '-rf', '/']).error).toBe(true);
    expect(NETWORK_SIM.run(initialWorld(), ['vim', '/etc/hosts']).lines[0]).toContain('sed');
  });
});

describe('networking lab tasks', () => {
  it('every task has a check and none pass at the start', () => {
    for (const t of lab.tasks) {
      expect(NETWORK_SIM.checks[t.id], t.id).toBeTypeOf('function');
      expect(NETWORK_SIM.checks[t.id]!(initialWorld(), []), t.id).toBe(false);
    }
  });

  it('the hinted commands complete every task', () => {
    const { world } = run([
      'dig api.shop.example.com',
      'traceroute shop.example.com',
      'traceroute api.shop.example.com',
      'curl -v https://api.shop.example.com/health',
      'getent hosts api.shop.example.com',
      'cat /etc/hosts',
      "sudo sed -i '/api.shop.example.com/d' /etc/hosts",
      'nc -vz api.shop.example.com 443',
      'ssh api-server',
      'ss -tlnp',
      'sudo ufw status',
      'sudo ufw allow 443/tcp',
      'exit',
      'curl https://api.shop.example.com/health',
    ]);
    for (const t of lab.tasks) expect(NETWORK_SIM.checks[t.id]!(world, []), t.id).toBe(true);
  });

  it('verify needs both fixes', () => {
    const { world } = run(['ssh api-server', 'sudo ufw allow 443/tcp', 'exit', 'curl https://api.shop.example.com/health']);
    expect(NETWORK_SIM.checks.verify!(world, [])).toBe(false);
  });
});

it('restores the simulated host, fixes and evidence without re-running history', () => {
  const { world } = run(["sudo sed -i '/api.shop.example.com/d' /etc/hosts", 'ssh api-server', 'sudo ufw allow 443/tcp']);
  expect(world).toMatchObject({ host: 'api-server', hostsStale: false, port443Open: true });
  const term = { ...emptyTerminal(), history: ['exit'] };
  expect(networkSession.save(world, term)).toBe(true);
  expect(networkSession.restore()).toEqual({ world, term });
  expect(networkSession.clear()).toBe(true);
  expect(networkSession.restore()).toBeUndefined();
});

it('rejects unknown saved hosts and invalid firewall settings', () => {
  for (const patch of [{ host: 'unknown' }, { port443Open: 'true' }, { hostsStale: 1 }, { events: null }]) {
    storage.set(STORAGE_KEYS.networking, JSON.stringify({ version: 1, world: { ...initialWorld(), ...patch }, term: emptyTerminal() }));
    expect(networkSession.restore()).toBe('invalid');
  }
  networkSession.clear();
});
