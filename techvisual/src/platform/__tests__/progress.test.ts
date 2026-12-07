import { describe, expect, it } from 'vitest';
import { createSafeStorage, STORAGE_KEYS } from '../../lib/storage';
import { itemKey } from '../../data/types';
import { currentStreak, earnedAchievements, levelFor, longestStreak, totalXp } from '../progress/gamification';
import {
  clearLab, completeLabTask, emptyProgress, exportProgress, importProgress, isLabComplete, isLessonComplete, loadFromRaw, markSection,
  MAX_IMPORT_BYTES, MAX_RECENT, migrateV1, parseProgress, recordScore, SECTION_IDS, setCareerPath, solveScenario, toggleBookmark, visit,
} from '../progress/model';
import { createProgressStore } from '../progress/store';

const NOW = new Date('2026-12-06T10:00:00');

describe('progress model', () => {
  it('parses garbage into an empty, valid record', () => {
    for (const bad of [null, 42, 'x', [], { version: 9 }, { lessons: 'no' }]) expect(parseProgress(bad)).toEqual(emptyProgress());
  });

  it('drops invalid entries but keeps valid ones', () => {
    const p = parseProgress({
      version: 2,
      lessons: { 'api-testing': { sections: ['analogy', 'bogus', 'quiz'] }, '../evil': { sections: ['analogy'] } },
      bookmarks: ['lesson:rag', 'nope', 'lesson:<script>'],
      recent: [{ key: 'lesson:rag', at: 'not a date' }, { key: 'lesson:rag', at: NOW.toISOString() }],
    });
    expect(p.lessons['api-testing']?.sections).toEqual(['analogy', 'quiz']);
    expect(Object.keys(p.lessons)).not.toContain('../evil');
    expect(p.bookmarks).toEqual(['lesson:rag']);
    expect(p.recent).toHaveLength(1);
  });

  it('migrates the v1 format and prefers v2 when both exist', () => {
    const v1 = JSON.stringify({ rag: { sections: ['analogy', 'explanation'], lastVisited: NOW.toISOString() } });
    expect(migrateV1(JSON.parse(v1)).lessons.rag?.sections).toEqual(['analogy', 'explanation']);
    expect(loadFromRaw(null, v1).lessons.rag).toBeTruthy();
    const v2 = JSON.stringify({ ...emptyProgress(), careerPath: 'devops' });
    expect(loadFromRaw(v2, v1).careerPath).toBe('devops');
    expect(loadFromRaw('{oops', null)).toEqual(emptyProgress());
  });

  it('marks sections once and completes a lesson only with every part', () => {
    let p = emptyProgress();
    for (const s of SECTION_IDS.slice(0, -1)) p = markSection(markSection(p, 'rag', s, NOW), 'rag', s, NOW);
    expect(p.lessons.rag?.sections).toHaveLength(SECTION_IDS.length - 1);
    expect(isLessonComplete(p, 'rag')).toBe(false);
    p = markSection(p, 'rag', 'quiz', NOW);
    expect(isLessonComplete(p, 'rag')).toBe(true);
    expect(p.activityDays).toEqual(['2026-12-06']);
  });

  it('keeps recent items unique, newest first and bounded', () => {
    let p = emptyProgress();
    for (let i = 0; i < MAX_RECENT + 5; i++) p = visit(p, itemKey('lesson', `l${i}`), new Date(NOW.getTime() + i));
    p = visit(p, itemKey('lesson', 'l3'), new Date(NOW.getTime() + 999));
    expect(p.recent).toHaveLength(MAX_RECENT);
    expect(p.recent[0]?.key).toBe('lesson:l3');
    expect(new Set(p.recent.map((r) => r.key)).size).toBe(MAX_RECENT);
  });

  it('toggles bookmarks, keeps best quiz score, completes labs, records scenarios once', () => {
    let p = toggleBookmark(emptyProgress(), itemKey('lesson', 'rag'));
    expect(p.bookmarks).toEqual(['lesson:rag']);
    expect(toggleBookmark(p, itemKey('lesson', 'rag')).bookmarks).toEqual([]);
    p = recordScore(recordScore(p, 'q', 4, 5, NOW), 'q', 2, 5, NOW);
    expect(p.quizzes.q).toMatchObject({ best: 4, total: 5, attempts: 2 });
    p = completeLabTask(p, 'lab', 'a', ['a', 'b'], NOW);
    expect(isLabComplete(p, 'lab')).toBe(false);
    p = completeLabTask(p, 'lab', 'b', ['a', 'b'], NOW);
    expect(isLabComplete(p, 'lab')).toBe(true);
    // Start the lab over (QA TV-028).
    const cleared = clearLab(p, 'lab');
    expect(cleared.labs.lab).toBeUndefined();
    expect(isLabComplete(cleared, 'lab')).toBe(false);
    expect(clearLab(cleared, 'lab')).toBe(cleared);
    p = solveScenario(p, 's', 0, 0, NOW);
    expect(solveScenario(p, 's', 3, 3, NOW).scenarios.s?.hintsUsed).toBe(0);
  });

  it('round-trips export and import and rejects bad files', () => {
    const p = setCareerPath(markSection(emptyProgress(), 'rag', 'analogy', NOW), 'devops');
    const back = importProgress(exportProgress(p, NOW));
    expect(back).toEqual({ ok: true, progress: p });
    expect(importProgress('not json')).toEqual({ ok: false, error: 'notJson' });
    expect(importProgress('{"format":"other"}')).toEqual({ ok: false, error: 'wrongFormat' });
    expect(importProgress('x'.repeat(MAX_IMPORT_BYTES + 1))).toEqual({ ok: false, error: 'tooLarge' });
  });

  it('refuses an export with a missing section instead of wiping that progress (QA TV-021)', () => {
    const full = JSON.parse(exportProgress(recordScore(emptyProgress(), 'hashing', 3, 4, NOW), NOW));
    for (const k of ['quizzes', 'labs', 'lessons', 'bookmarks']) {
      const cut = structuredClone(full);
      delete cut.progress[k];
      expect(importProgress(JSON.stringify(cut))).toEqual({ ok: false, error: 'incomplete' });
    }
    const wrongType = structuredClone(full);
    wrongType.progress.quizzes = [];
    expect(importProgress(JSON.stringify(wrongType))).toEqual({ ok: false, error: 'incomplete' });
  });
});

describe('gamification', () => {
  it('derives XP and levels from progress', () => {
    expect(totalXp(emptyProgress())).toBe(0);
    expect(levelFor(0).level).toBe(1);
    expect(levelFor(100).level).toBe(2);
    expect(levelFor(1_000_000).next).toBeNull();
    let p = emptyProgress();
    for (const s of SECTION_IDS) p = markSection(p, 'rag', s, NOW);
    expect(totalXp(p)).toBeGreaterThan(0);
    expect(earnedAchievements(p).map((a) => a.id)).toEqual(expect.arrayContaining(['first-steps', 'lesson-complete']));
  });

  it('counts streaks, allowing today to be missing', () => {
    const days = ['2026-12-03', '2026-12-04', '2026-12-05', '2026-11-01'];
    expect(currentStreak(days, NOW)).toBe(3);
    expect(currentStreak(['2026-12-01'], NOW)).toBe(0);
    expect(longestStreak(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-03'])).toBe(3);
  });
});

describe('progress store', () => {
  const memory = () => {
    const data = new Map<string, string>();
    const s = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
    return { data, storage: createSafeStorage(() => s as unknown as Storage) };
  };

  it('persists updates, removes the v1 key and notifies subscribers', () => {
    const { data, storage } = memory();
    data.set(STORAGE_KEYS.progressV1, JSON.stringify({ rag: { sections: ['analogy'] } }));
    const store = createProgressStore(storage);
    let calls = 0;
    store.subscribe(() => calls++);
    expect(store.get().lessons.rag).toBeTruthy();
    store.update((p) => markSection(p, 'rag', 'explanation', NOW));
    expect(calls).toBe(1);
    expect(JSON.parse(data.get(STORAGE_KEYS.progress)!).lessons.rag.sections).toEqual(['analogy', 'explanation']);
    expect(data.has(STORAGE_KEYS.progressV1)).toBe(false);
    store.clearAll();
    expect(data.size).toBe(0);
    expect(store.get()).toEqual(emptyProgress());
  });

  it('keeps working in memory when storage throws', () => {
    const store = createProgressStore(createSafeStorage(() => { throw new Error('blocked'); }));
    store.update((p) => markSection(p, 'rag', 'analogy', NOW));
    expect(store.get().lessons.rag?.sections).toEqual(['analogy']);
    expect(store.writable()).toBe(false);
  });
});
