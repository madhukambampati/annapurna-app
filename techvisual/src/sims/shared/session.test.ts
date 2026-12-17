import { afterEach, describe, expect, it } from 'vitest';
import { storage, STORAGE_KEYS } from '../../lib/storage';
import { emptyTerminal, MAX_HISTORY, MAX_OUTPUT_LINES } from '../../platform/terminal/terminal';
import { databaseSession } from '../database/session';
import { DB_SIM } from '../database/sql';
import { DOCKER_SIM } from '../docker/docker';
import { dockerSession } from '../docker/session';
import { LINUX_SIM } from '../linux/linux';
import { serverSession } from '../linux/session';
import { script } from './labSim';
import { boundedTerminal, validTerminal } from './session';

afterEach(() => localStorage.clear());
const term = { ...emptyTerminal(['<b>never markup</b>']), history: ['last sample command'] };

describe('Full lab snapshots', () => {
  it('round trips containers, ports and a named volume with recent output', () => {
    const { world } = script(DOCKER_SIM, [
      'docker run -d --name web -p 8080:80 shop-web:1.0',
      'docker run -d --name db -e POSTGRES_PASSWORD=pw -v shopdata:/var/lib/postgresql/data postgres:16',
      'docker exec db psql -c "insert sample orders"',
      'docker build -t shop-web:1.1 -f Dockerfile.multistage .', 'docker images',
    ]);
    expect(world.volumes.shopdata).toBe(3);
    expect(dockerSession.save(world, term)).toBe(true);
    expect(dockerSession.restore()).toEqual({ world, term });
    expect(dockerSession.clear()).toBe(true);
    expect(dockerSession.restore()).toBeUndefined();
  });

  it('keeps changes to services, disk and processes without running the transcript', () => {
    const { world } = script(LINUX_SIM, [
      'df -h', 'du -sh /var/log/shop/*', 'truncate -s 0 /var/log/shop/debug.log',
      'systemctl restart shop-api', 'kill -9 2417', 'chmod +x /opt/backup.sh',
    ]);
    expect(world.shopApi).toBe('active');
    expect(serverSession.save(world, term)).toBe(true);
    expect(serverSession.restore()).toEqual({ world, term });
  });

  it('saves the index and plan, never the 20,000 sample rows', () => {
    const { world } = script(DB_SIM, ['CREATE INDEX by_id ON orders (customer_id);',
      'EXPLAIN ANALYZE SELECT id FROM orders WHERE customer_id = 42 ORDER BY id LIMIT 1;']);
    expect(world.last?.returned).toBe(1);
    expect(databaseSession.save(world, term)).toBe(true);
    expect(storage.get(STORAGE_KEYS.database)!.length).toBeLessThan(2000);
    expect(databaseSession.restore()).toEqual({ world, term });
  });

  it.each([
    [STORAGE_KEYS.docker, dockerSession, { ...DOCKER_SIM.initial(), containers: [{ port: 'x' }] }],
    [STORAGE_KEYS.linux, serverSession, { ...LINUX_SIM.initial(), procs: [null] }],
    [STORAGE_KEYS.database, databaseSession, { ...DB_SIM.initial(), indexes: ['__proto__'] }],
  ] as const)('rejects malformed, oversized or foreign snapshots in %s without overwriting them', (key, session, world) => {
    for (const raw of ['{bad', 'a'.repeat(265000), JSON.stringify({version: 1, world, term}), JSON.stringify({version: 2, world, term})]) {
      storage.set(key, raw);
      expect(session.restore()).toBe('invalid');
      expect(storage.get(key)).toBe(raw);
    }
  });

  it('bounds the latest transcript, rejects malformed entries and discards excess history', () => {
    const raw = { ...emptyTerminal(Array<string>(MAX_OUTPUT_LINES + 1).fill('x'.repeat(1024))),
      history: Array<string>(MAX_HISTORY + 1).fill('help') };
    expect(validTerminal(raw)).toBe(false);
    const clipped = boundedTerminal(raw);
    expect(clipped.lines).toHaveLength(64);
    expect(clipped.history).toHaveLength(MAX_HISTORY);
    expect(validTerminal(clipped)).toBe(true);
    expect(validTerminal({ lines: [{ kind: 'markup', text: 'x' }], history: [] })).toBe(false);
  });
});
