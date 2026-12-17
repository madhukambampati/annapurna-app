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

it('only credits an image size comparison after the learner can see both images', () => {
  const build = 'docker build -t shop-web:1.1 -f Dockerfile.multistage .';
  expect(doneAfter([build])).not.toContain('size');
  expect(doneAfter(['docker images', build])).not.toContain('size');
  expect(doneAfter([build.replace('1.1', '1.0'), 'docker images'])).not.toContain('size');
  expect(doneAfter([build, 'docker images'])).toContain('size');
  expect(doneAfter([build, 'docker image ls'])).toContain('size');
});

it.each(['docker images invalid', 'docker logs api invalid', 'docker start api extra', 'docker volume ls unknown',
  'docker rm --oops api', 'docker rm api missing', 'docker rm api api', 'docker rm -f', 'docker help missing',
  'docker run shop-web:1.0', 'docker run -p 8080:80 shop-web:1.0',
  'docker run -d --name= shop-web:1.0', 'docker run -d -p 80000:80 shop-web:1.0',
  'docker run --name --bad shop-web:1.0', 'docker run -d shop-web:1.0 extra',
  'docker build --typo -t x -f Dockerfile.multistage .', 'docker build -t x -f constructor .',
  'docker build -t x . extra', 'cat constructor', 'curl --bad localhost:8080'])('rejects %s without credit or mutation', line => {
  const result = DOCKER_SIM.run(DOCKER_SIM.initial(), line.split(' '));
  expect(result.error).toBe(true);
  expect(result.world).toEqual(DOCKER_SIM.initial());
});

it('checks every target before removing containers, even with short IDs and name collisions', () => {
  const { world } = run(['docker run -d --name 5d2 shop-web:1.0']);
  const bad = DOCKER_SIM.run(world, ['docker', 'rm', 'api', '5d2']);
  expect(bad.error).toBe(true);
  expect(bad.world).toBe(world);
  expect(DOCKER_SIM.run(world, ['docker', 'rm', '-f', '5d2']).world.containers.map(c => c.name)).toEqual(['api']);
  expect(DOCKER_SIM.run(world, ['docker', 'rm', '-f', '5d2', 'api']).world.containers).toEqual([]);
});

it('requires the requested port for the full lab', () => {
  expect(doneAfter(['docker run -d -p 9090:80 shop-web:1.0', 'curl localhost:9090'])).not.toContain('port');
});
