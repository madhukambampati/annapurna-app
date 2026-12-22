import { describe, expect, it } from 'vitest';
import { storage, STORAGE_KEYS } from '../../lib/storage';
import { emptyProgress, exportProgress, importProgress, readStoredProgress } from './model';
import { buildSummary, due, recordBuild } from './pythonBuild';
import { createProgressStore } from './store';

const first = new Date('2026-01-12T15:30:00Z');
const tomorrow = new Date('2026-01-13T15:30:00Z');
const early = new Date(tomorrow.getTime() - 1);
const passed = recordBuild({}, 'print', false, 'pass', first);
const legacy = { ...emptyProgress(), checklists: { 'programming-python': ['module-1-predict', 'module-1-trace'] } };

describe('Python checkout practice', () => {
  it('resumes unfinished work and remembers help until the first pass', () => {
    const started = recordBuild({}, 'basket', false, 'miss', first);
    const helped = recordBuild(started, 'basket', false, 'help', first);
    expect(recordBuild(helped, 'basket', false, 'help', first)).toBe(helped);
    expect(buildSummary(helped, +first)).toMatchObject({ next: 'basket', done: 0 });
    const success = recordBuild(helped, 'basket', false, 'pass', first);
    expect(success.basket).toEqual({ checks: 2, helped: true, passedAt: first.toISOString() });
    expect(buildSummary(success, +first)).toMatchObject({ next: 'print', done: 1, solo: 0 });
    expect(recordBuild(success, 'basket', false, 'miss', tomorrow)).toBe(success);
    expect(recordBuild(passed, 'print', false, 'help', tomorrow)).toBe(passed);
  });

  it('unlocks a different problem only after a full 24 hours and tracks its help separately', () => {
    expect(recordBuild(passed, 'tax', true, 'pass', tomorrow)).toBe(passed);
    expect(recordBuild(passed, 'print', true, 'help', early)).toBe(passed);
    expect(recordBuild(passed, 'print', true, 'pass', early)).toBe(passed);
    expect(due(passed.print, +early)).toBe(false);
    expect(buildSummary(passed, +tomorrow).ready).toEqual(['print']);
    const assisted = recordBuild(passed, 'print', true, 'help', tomorrow);
    const done = recordBuild(assisted, 'print', true, 'pass', tomorrow);
    expect(buildSummary(done, +tomorrow)).toMatchObject({ done: 1, solo: 1, reviewed: 1, recalled: 0, ready: [] });
    expect(recordBuild(done, 'print', true, 'pass', tomorrow)).toBe(done);
    const independent = recordBuild(passed, 'print', true, 'pass', tomorrow);
    expect(buildSummary(independent, +tomorrow).recalled).toBe(1);
  });

  it('loads older v2 records unchanged and restores outcomes without code or draft storage', () => {
    const old = exportProgress(legacy, first);
    expect(old).not.toContain('pythonBuild');
    expect(importProgress(old, first)).toEqual({ ok: true, progress: legacy });
    storage.set(STORAGE_KEYS.progress, JSON.stringify(legacy));
    const store = createProgressStore(storage);
    expect(store.recovery()).toBeNull();
    expect(store.get()).toEqual(legacy);
    const review = recordBuild(passed, 'print', true, 'pass', tomorrow);
    const pythonBuild = recordBuild(review, 'tax', false, 'help', tomorrow);
    store.update(p => ({ ...p, pythonBuild }));
    storage.set(STORAGE_KEYS.pythonDrafts, JSON.stringify({ print: 'print("private marker")' }));
    const afterReload = createProgressStore(storage);
    expect(afterReload.recovery()).toBeNull();
    expect(afterReload.get()).toEqual({ ...legacy, pythonBuild });
    const backup = exportProgress(afterReload.get(), tomorrow);
    expect(backup).not.toContain('private marker');
    const result = importProgress(backup, tomorrow);
    if (!result.ok) throw new Error(result.error);
    expect(result.progress).toEqual({ ...legacy, pythonBuild });
    expect(afterReload.replace(result.progress)).toBe('restored');
    expect(storage.get(STORAGE_KEYS.pythonDrafts)).toBeNull();
    storage.set(STORAGE_KEYS.pythonDrafts, '{}');
    expect(afterReload.clearAll()).toBe(true);
    expect(storage.get(STORAGE_KEYS.pythonDrafts)).toBeNull();
    expect(storage.get(STORAGE_KEYS.progress)).toBeNull();
    expect(afterReload.get()).toEqual(emptyProgress());
  });

  it.each([
    { checks: -1, helped: false },
    { checks: 10000, helped: false },
    { checks: 0, helped: false },
    { checks: 0, helped: true, passedAt: first.toISOString() },
    { checks: 1, helped: 'no' },
    { checks: 1, helped: false, passedAt: '2026-02-30T10:00:00Z' },
    { checks: 1, helped: false, passedAt: tomorrow.toISOString() },
  ])('rejects invalid outcomes on import and salvages other progress on load %j', invalid => {
    const progress = { ...legacy, pythonBuild: { ...passed, stock: invalid } };
    const backup = JSON.stringify({ format: 'techvisual-progress', progress });
    expect(importProgress(backup, first)).toEqual({ ok: false, error: 'invalidRecords' });
    expect(readStoredProgress(JSON.stringify(progress), null, first)).toEqual({
      recovery: 'repaired', progress: { ...legacy, pythonBuild: passed },
    });
  });

  it('rejects early review credit, unknown tasks and injected fields without discarding the original pass', () => {
    const pythonBuild = {
      print: { ...passed.print, code: 'secret', review: { ...passed.print, passedAt: early.toISOString() } },
      unknown: passed.print,
    };
    const progress = { ...legacy, pythonBuild };
    expect(readStoredProgress(JSON.stringify(progress), null, tomorrow)).toEqual({
      recovery: 'repaired', progress: { ...legacy, pythonBuild: passed },
    });
  });
});
