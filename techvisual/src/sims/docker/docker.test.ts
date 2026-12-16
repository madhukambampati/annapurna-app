import { describe, expect, it } from 'vitest';
import { script } from '../shared/labSim';
import { DOCKER_SIM } from './docker';

const run = (lines: string[]) => script(DOCKER_SIM, lines);
const doneAfter = (lines: string[]) => {
  const { world } = run(lines);
  return Object.entries(DOCKER_SIM.checks).filter(([, c]) => c(world, lines)).map(([k]) => k).sort();
};

describe('docker simulation', () => {
  it('supports both spellings for listing stopped containers and all images', () => {
    expect(run(['docker ps --all'])).toEqual(run(['docker ps -a']));
    expect(run(['docker image ls --all'])).toEqual(run(['docker images -a']));
    expect(run(['docker ps -a --bad', 'docker images']).world.events).toEqual(['images']);
  });

  it('a container without a published port is not reachable from the laptop', () => {
    expect(run(['docker run -d --name web shop-web:1.0', 'curl localhost:8080']).out.join('\n')).toContain('Connection refused');
    expect(run(['docker run -d --name web -p 8080:80 shop-web:1.0', 'curl localhost:8080']).out.join('\n')).toContain('Welcome');
  });

  it('reusing a container name fails with a conflict', () => {
    expect(run(['docker run -d --name api -e DATABASE_URL=x shop-api:2.1']).out.join('\n')).toContain('Conflict');
  });

  it('data in the container layer is lost on rm; data in a volume survives', () => {
    const lost = run([
      'docker run -d --name db -e POSTGRES_PASSWORD=pw postgres:16', 'docker exec db psql -c "insert sample orders"',
      'docker rm -f db', 'docker run -d --name db -e POSTGRES_PASSWORD=pw postgres:16', 'docker exec db psql -c "select count(*) from orders"',
    ]);
    expect(lost.out.join('\n')).toMatch(/\n\s+0\n/);
    const kept = run([
      'docker run -d --name db -e POSTGRES_PASSWORD=pw -v shopdata:/var/lib/postgresql/data postgres:16', 'docker exec db psql -c "insert sample orders"',
      'docker rm -f db', 'docker run -d --name db -e POSTGRES_PASSWORD=pw -v shopdata:/var/lib/postgresql/data postgres:16', 'docker exec db psql -c "select count(*) from orders"',
    ]);
    expect(kept.out.join('\n')).toMatch(/\n\s+3\n/);
  });

  it('a full walkthrough completes every task', () => {
    expect(doneAfter([
      'docker ps -a', 'docker images',
      'docker run -d --name web -p 8080:80 shop-web:1.0', 'curl localhost:8080',
      'docker logs api', 'docker rm api', 'docker run -d --name api -e DATABASE_URL=postgres://shop:shop@db:5432/shop shop-api:2.1',
      'docker run -d --name db -e POSTGRES_PASSWORD=pw -v shopdata:/var/lib/postgresql/data postgres:16', 'docker exec db psql -c "insert sample orders"',
      'docker rm -f db', 'docker run -d --name db -e POSTGRES_PASSWORD=pw -v shopdata:/var/lib/postgresql/data postgres:16', 'docker exec db psql -c "select count(*) from orders"',
      'docker build -t shop-web:1.1 -f Dockerfile.multistage .', 'docker images',
    ])).toEqual(Object.keys(DOCKER_SIM.checks).sort());
  });
});
