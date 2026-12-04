import { describe, expect, it } from 'vitest';
import {
  crash, createLifecycle, diskUsage, MAX_CONTAINERS, MAX_LIFECYCLE_EVENTS, rebuild, remove, run, setMountVolume,
  setRestartPolicy, start, tick, writeFile, type LifecycleState,
} from './sim';

describe('diskUsage', () => {
  it('stores image layers once, however many containers', () => {
    expect(diskUsage({ containers: 5, imageMb: 400, writeMb: 20 })).toEqual({
      sharedMb: 400, writableMb: 100, totalMb: 500, fullCopiesMb: 2100, savedMb: 1600,
    });
  });

  it('one container saves nothing; zero containers use nothing', () => {
    expect(diskUsage({ containers: 1, imageMb: 300, writeMb: 10 }).savedMb).toBe(0);
    expect(diskUsage({ containers: 0, imageMb: 300, writeMb: 10 }).totalMb).toBe(0);
  });

  it('savings grow with each extra container', () => {
    const saved = (n: number) => diskUsage({ containers: n, imageMb: 200, writeMb: 0 }).savedMb;
    expect(saved(3) - saved(2)).toBe(200);
  });
});

describe('rebuild', () => {
  it('reuses everything when nothing changed', () => {
    expect(rebuild('none').map((l) => l.status)).toEqual(['cached', 'cached', 'cached']);
  });

  it('rebuilds the changed layer and every layer after it', () => {
    expect(rebuild('code').map((l) => l.status)).toEqual(['cached', 'cached', 'rebuilt']);
    expect(rebuild('deps').map((l) => l.status)).toEqual(['cached', 'rebuilt', 'rebuilt']);
    expect(rebuild('base').map((l) => l.status)).toEqual(['rebuilt', 'rebuilt', 'rebuilt']);
  });
});

const c = (s: LifecycleState, id: string) => s.containers.find((x) => x.id === id);
const types = (s: LifecycleState) => s.events.map((e) => e.type);

describe('container lifecycle', () => {
  it('starts with one running container', () => {
    const s = createLifecycle();
    expect(s.containers).toEqual([{ id: 'web-1', status: 'running', files: 0, usesVolume: false, restarts: 0 }]);
  });

  it('files written without a volume live in the container layer and survive a crash and restart', () => {
    let s = writeFile(writeFile(createLifecycle(), 'web-1'), 'web-1');
    expect(c(s, 'web-1')!.files).toBe(2);
    s = crash(s, 'web-1');
    expect(c(s, 'web-1')!.status).toBe('exited');
    expect(writeFile(s, 'web-1')).toBe(s);
    s = start(s, 'web-1');
    expect(c(s, 'web-1')).toMatchObject({ status: 'running', files: 2 });
  });

  it('removing a container deletes its files; a new container starts clean', () => {
    let s = writeFile(createLifecycle(), 'web-1');
    s = remove(s, 'web-1');
    expect(s.events.at(-1)).toEqual({ type: 'removed', container: 'web-1', count: 1 });
    s = run(s);
    expect(c(s, 'web-2')!.files).toBe(0);
  });

  it('data on a volume survives removal and is seen by new containers', () => {
    let s = remove(createLifecycle(), 'web-1');
    s = run(setMountVolume(s, true));
    s = writeFile(writeFile(s, 'web-2'), 'web-2');
    expect(s.volumeFiles).toBe(2);
    expect(c(s, 'web-2')!.files).toBe(0);
    s = run(remove(s, 'web-2'));
    expect(s.events.at(-1)).toEqual({ type: 'created', container: 'web-3', count: 2 });
    expect(types(s)).toContain('wroteVolume');
  });

  it('restart policy restarts crashed containers on the next tick', () => {
    let s = crash(createLifecycle(), 'web-1');
    expect(tick(s)).toBe(s);
    s = tick(setRestartPolicy(s, true));
    expect(c(s, 'web-1')).toMatchObject({ status: 'running', restarts: 1 });
    expect(types(s).at(-1)).toBe('autoRestarted');
  });

  it('limits containers and ignores invalid actions', () => {
    let s = createLifecycle();
    for (let i = 0; i < 5; i++) s = run(s);
    expect(s.containers).toHaveLength(MAX_CONTAINERS);
    expect(start(s, 'web-1')).toBe(s);
    expect(crash(s, 'nope')).toBe(s);
    expect(remove(s, 'nope')).toBe(s);
    for (let i = 0; i < 20; i++) s = writeFile(s, 'web-1');
    expect(s.events.length).toBeLessThanOrEqual(MAX_LIFECYCLE_EVENTS);
  });
});
