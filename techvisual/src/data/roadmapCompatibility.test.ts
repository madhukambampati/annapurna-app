import { expect, it, vi } from 'vitest';
import { storage, STORAGE_KEYS } from '../lib/storage';
import { checklistIds, labTasks, publishedKey } from '../platform/progress/catalogue';
import { totalXp } from '../platform/progress/gamification';
import { completeLabTask, emptyProgress, exportProgress, importProgress } from '../platform/progress/model';
import { createProgressStore } from '../platform/progress/store';
import { languageStatus } from '../programming/progression';
import learner from '../test/fixtures/learner-2c95d5d.json' with { type: 'json' };
import baseline from '../test/fixtures/roadmaps-2c95d5d.json' with { type: 'json' };
import { CAREER_PATHS } from './careers';
import { roadmapListId } from './guidedRoadmaps';
import { journey } from './journey';
import { resumeTarget } from './nextStudy';
import { findStudyLink } from './studyLinks';

// Frozen from 2c95d5d's expanded journey steps, including prerequisites.
// Keep every occurrence, including reviews such as the AI path's second RAG
// project. Group by kind for readability. Reordering activities is allowed.
const paths = Object.entries(baseline);
const later = new Date('2026-12-23T12:00:00Z');

it('retains all 30 published career paths and their original checklist keys', () => {
  expect(paths).toHaveLength(30);
  expect(CAREER_PATHS.map(path => roadmapListId(path.id)).sort()).toEqual(Object.keys(baseline).sort());
});

for (const [list, { steps, ...groups }] of paths) {
  const id = list.slice('roadmap-'.length);
  it('retains every activity, repeat and saved milestone in ' + list, () => {
    const plan = journey(id, emptyProgress());
    expect(roadmapListId(id)).toBe(list);
    expect(plan.steps.map(step => step.id)).toEqual(steps);
    expect(checklistIds(list)).toEqual(steps);
    const expected = Object.entries(groups).flatMap(([kind, ids]) => ids.map(slug => kind + ':' + slug));
    const actual = plan.steps.flatMap(step => step.resources);
    expect(actual.sort()).toEqual(expected.sort());
    for (const key of actual) {
      expect(publishedKey(key), key).toBe(true);
      expect(findStudyLink(key)?.url, key).toMatch(/^\//);
    }
    // Use historical keys, even for steps absent in the sample learner's file.
    const progress = { ...learner.progress, checklists: { [list]: steps } };
    const imported = importProgress(JSON.stringify({ ...learner, progress }), later);
    if (!imported.ok) throw new Error(imported.error);
    expect(imported.progress.checklists[list]).toEqual(steps);
    expect(journey(id, imported.progress).percent).toBe(100);
  });
}

// Synthetic v2 export captured with exportProgress. The A release f31cf6f
// used byte-identical model, catalogue, scoring and input files to 2c95d5d.
// Never recreate this fixture from the implementation under test.
it('resumes the original v2 browser save and imports its backup without dropping earned work', () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  try {
    vi.setSystemTime(later);
    expect(STORAGE_KEYS.progress).toBe('techvisual.progress.v2');
    window.localStorage.setItem('techvisual.progress.v2', JSON.stringify(learner.progress));
    const saved = createProgressStore(storage);
    expect(saved.recovery()).toBeNull();
    expect(saved.get()).toEqual(learner.progress);
    expect(saved.rawBackup()).toBeNull();
    expect(totalXp(saved.get())).toBe(705);
    expect(languageStatus('python', saved.get()).foundations).toMatchObject({ step: 0, stage: 2 });
    expect(journey('qa-automation', saved.get()).steps[0]).toMatchObject({ id: 'manual-qa', inherited: true, done: true });
    // Original weighted step progress includes a partial RAG lesson and the Git lab.
    expect(resumeTarget(saved.get())).toMatchObject({ url: '/labs/ml-training', percent: 30 });

    const backup = importProgress(JSON.stringify(learner), later);
    if (!backup.ok) throw new Error(backup.error);
    expect(backup.progress).toEqual(learner.progress);
    window.localStorage.clear();
    const restored = createProgressStore(storage);
    expect(restored.replace(backup.progress)).toBe('restored');
    expect(restored.get()).toEqual(saved.get());

    // Finish the partly completed lab. The old two tasks must still count.
    for (const task of ['leakage', 'overfit', 'drift']) {
      restored.update(p => completeLabTask(p, 'ml-training', task, labTasks('ml-training')!, later));
    }
    const reopened = createProgressStore(storage);
    expect(reopened.recovery()).toBeNull();
    expect(reopened.get()).toEqual(restored.get());
    expect(reopened.get().checklists).toEqual(learner.progress.checklists);
    expect(journey('ai-engineer', reopened.get()).current?.id).toBe('llm-api');
    expect(totalXp(reopened.get())).toBe(850);
    expect(importProgress(exportProgress(reopened.get(), later), later)).toEqual({ ok: true, progress: reopened.get() });
  } finally {
    vi.useRealTimers();
  }
});
