import { beforeEach, describe, expect, it, vi } from 'vitest';
import { storage, STORAGE_KEYS as keys } from '../../lib/storage';
import { addAssessment, emptyProgress, exportProgress, importProgress, markSection, readStoredProgress, toggleBookmark, type Progress } from './model';
import { mergeBuild, recordBuild } from './pythonBuild';
import { createProgressStore } from './store';

const now = new Date('2026-01-12T15:30:00Z');
const at = now.toISOString();
const print = recordBuild({}, 'print', false, 'pass', now);
const stock = recordBuild({}, 'stock', false, 'pass', now);
const json = (key: string) => JSON.parse(storage.get(key)!);
const save = (key: string, value: unknown) => storage.set(key, JSON.stringify(value));
beforeEach(() => { localStorage.clear(); });

/** One of everything a later release might add. */
const future = {
  ...emptyProgress(),
  lessons: { rag: { sections: ['analogy', 'recap'], confidence: 4 }, 'new-lesson': { sections: ['quiz'] } },
  quizzes: { 'lesson-new-lesson': { best: 9, total: 9, attempts: 1, last: at } },
  labs: { 'new-lab': { tasks: ['a'] }, 'kubernetes-cluster': { tasks: ['new-task'], practice: ['expert'] } },
  scenarios: { 'new-scenario': { solvedAt: at, hintsUsed: 0, wrongAttempts: 0 } },
  checklists: { 'course-python': ['predict-first-greeting', 'new-step'], 'course-go': ['one'] },
  assessments: [{ id: 'new-assessment', at, score: 1, total: 2, byTopic: { go: { correct: 1, total: 2 } } }],
  bookmarks: ['lesson:rag', 'lesson:new-lesson'],
  recent: [{ key: 'lesson:new-lesson', at }],
  careerPath: 'new-path',
};

describe('entries from a later release', () => {
  it('are kept without a repair, without credit and through ordinary edits', () => {
    save(keys.progress, future);
    const store = createProgressStore(storage);
    expect(store.recovery()).toBeNull();
    expect(storage.get(keys.damagedProgress)).toBeNull();
    expect(store.get().lessons).toEqual({ rag: { sections: ['analogy'] } });
    expect(store.get().bookmarks).toEqual(['lesson:rag']);
    expect(store.get().careerPath).toBeUndefined();
    store.update(p => markSection(p, 'rag', 'quiz', now));
    const saved = json(keys.progress);
    expect(saved).toEqual({ ...future,
      lessons: { ...future.lessons, rag: { sections: ['analogy', 'quiz', 'recap'], confidence: 4 } },
      activityDays: saved.activityDays });
    expect(createProgressStore(storage).recovery()).toBeNull();
    const exported = JSON.parse(exportProgress(store.get(), now)).progress;
    expect(exported).toEqual(saved);
  });

  it('move unknown fields out of the reach of older builds', () => {
    save(keys.progress, { ...emptyProgress(), rustBuild: { hello: 1 }, pythonBuild: print });
    const store = createProgressStore(storage);
    expect(store.recovery()).toBeNull();
    expect(json(keys.progress)).toEqual(emptyProgress());
    expect(json(keys.moreProgress)).toEqual({ version: 1, rustBuild: { hello: 1 }, pythonBuild: print });
    store.update(p => toggleBookmark(p, 'lesson:rag'));
    expect(json(keys.moreProgress).rustBuild).toEqual({ hello: 1 });
  });

  it('include new shop tasks and new fields of an attempt', () => {
    const more = { version: 1, pythonBuild: { ...print, print: { ...print.print, minutes: 3 }, invoice: { checks: 1, helped: false } } };
    save(keys.progress, emptyProgress());
    save(keys.moreProgress, more);
    const store = createProgressStore(storage);
    expect(store.recovery()).toBeNull();
    expect(store.get().pythonBuild).toEqual(print);
    store.update(p => ({ ...p, pythonBuild: recordBuild(p.pythonBuild!, 'stock', false, 'pass', now) }));
    expect(json(keys.moreProgress)).toEqual({ ...more, pythonBuild: { ...more.pythonBuild, ...stock } });
  });

  it('respect a later choice and bounded lists', () => {
    save(keys.progress, { ...future, recent: Array.from({ length: 12 }, (_, i) => ({ key: 'lesson:new-' + i, at })) });
    const store = createProgressStore(storage);
    const attempt = { id: 'aws', at, score: 0, total: 15, byTopic: { cloud: { correct: 0, total: 15 } } };
    store.update(p => ({ ...p, careerPath: 'devops', recent: [{ key: 'lesson:rag', at: '2026-01-12T15:31:00Z' }] } as Progress));
    for (let i = 0; i < 100; i++) store.update(p => addAssessment(p, attempt, now));
    const saved = json(keys.progress);
    expect(saved.careerPath).toBe('devops');
    expect(saved.recent).toHaveLength(12);
    expect(saved.recent[0].key).toBe('lesson:rag');
    expect(saved.assessments).toHaveLength(100);
    expect(saved.assessmentBests).toEqual(future.assessments);
  });

  it('do not excuse damage or a hostile key', () => {
    for (const bad of [
      { ...future, quizzes: 'damaged' }, { ...future, lessons: { rag: { sections: 7 } } },
      { ...future, checklists: { 'course-python': [{}] } },
    ]) expect(readStoredProgress(JSON.stringify(bad), null, now).recovery).toBe('repaired');
    const hostile = JSON.stringify(emptyProgress()).replace('{', '{"__proto__":{"x":1},');
    const read = readStoredProgress(hostile, null, now);
    expect(read.recovery).not.toBeNull();
    expect((read.progress as unknown as { x?: number }).x).toBeUndefined();
  });

  it('still cannot replace a learner’s work through an import', () => {
    expect(importProgress(JSON.stringify({ format: 'techvisual-progress', progress: future }), now)).toEqual({ ok: false, error: 'invalidRecords' });
  });
});

describe('the second record', () => {
  it('rescues practice from the damaged copy once and never after a restore', () => {
    save(keys.progress, emptyProgress());
    save(keys.damagedProgress, { ...emptyProgress(), pythonBuild: print });
    const store = createProgressStore(storage);
    expect(store.get().pythonBuild).toEqual(print);
    expect(json(keys.moreProgress).pythonBuild).toEqual(print);
    expect(store.replace(emptyProgress())).toBe('restored');
    expect(createProgressStore(storage).get()).toEqual(emptyProgress());
    save(keys.damagedProgress, { ...emptyProgress(), pythonBuild: stock });
    expect(createProgressStore(storage).get().pythonBuild).toEqual(stock);
  });

  it('merges a save from another tab instead of overwriting it', () => {
    save(keys.progress, emptyProgress());
    const a = createProgressStore(storage);
    const b = createProgressStore(storage);
    a.update(p => ({ ...p, pythonBuild: print }));
    b.update(p => ({ ...p, pythonBuild: stock }));
    expect(b.get().pythonBuild).toEqual({ ...print, ...stock });
    expect(createProgressStore(storage).get().pythonBuild).toEqual({ ...print, ...stock });
  });

  it('keeps the first pass and its follow-up in either order', () => {
    const next = new Date(+now + 864e5);
    const reviewed = recordBuild(print, 'print', true, 'pass', next);
    const again = recordBuild(recordBuild({}, 'print', false, 'help', next), 'print', false, 'pass', next);
    const started = recordBuild({}, 'print', false, 'miss', now);
    for (const other of [again, started, print, undefined]) {
      expect(mergeBuild(reviewed, other)).toEqual(reviewed);
      expect(mergeBuild(other, reviewed)).toEqual(reviewed);
    }
  });

  it('is discarded when an older build deleted the main record', () => {
    save(keys.moreProgress, { version: 1, pythonBuild: print });
    const store = createProgressStore(storage);
    expect(store.get()).toEqual(emptyProgress());
    expect(storage.get(keys.moreProgress)).toBeNull();
  });

  it('repairs its own damage and keeps the original', () => {
    save(keys.progress, emptyProgress());
    storage.set(keys.moreProgress, '{broken');
    const store = createProgressStore(storage);
    expect(store.recovery()).toBe('repaired');
    expect(store.rawBackup()).toBe('{broken');
    expect(createProgressStore(storage).recovery()).toBeNull();
  });

  it('falls back to v2 when there is no room for a second key, and moves later', () => {
    save(keys.progress, emptyProgress());
    const set = Storage.prototype.setItem;
    const blocked = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
      if (key === keys.moreProgress) throw new DOMException('Full', 'QuotaExceededError');
      set.call(this, key, value);
    });
    const store = createProgressStore(storage);
    store.update(p => ({ ...p, pythonBuild: print }));
    expect(store.writable()).toBe(true);
    expect(json(keys.progress).pythonBuild).toEqual(print);
    expect(createProgressStore(storage).get().pythonBuild).toEqual(print);
    blocked.mockRestore();
    expect(createProgressStore(storage).get().pythonBuild).toEqual(print);
    expect(json(keys.progress).pythonBuild).toBeUndefined();
  });

  it('puts the previous practice back when a restore fails', () => {
    save(keys.progress, emptyProgress());
    const store = createProgressStore(storage);
    store.update(p => ({ ...p, pythonBuild: print }));
    const before = [storage.get(keys.progress), storage.get(keys.moreProgress)];
    const set = Storage.prototype.setItem;
    const blocked = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
      if (key !== keys.progress) set.call(this, key, value);
    });
    expect(store.replace(toggleBookmark({ ...emptyProgress(), pythonBuild: stock }, 'lesson:rag'))).toBe('failed');
    blocked.mockRestore();
    expect([storage.get(keys.progress), storage.get(keys.moreProgress)]).toEqual(before);
    expect(store.get().pythonBuild).toEqual(print);
  });
});
