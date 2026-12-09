import { describe, expect, it } from 'vitest';
import { CAREER_PATHS } from './careers';
import { findDoc } from './catalog';
import { guidedRoadmap, roadmapListId } from './guidedRoadmaps';
import { emptyProgress, parseProgress, toggleChecklistItem } from '../platform/progress/model';

describe('guided career roadmaps', () => {
  it.each(CAREER_PATHS.map(({ id, title }) => [id, title]))('provides an actionable guide for %s (%s)', (id) => {
    const guide = guidedRoadmap(id)!;
    expect(guide.steps.length).toBeGreaterThanOrEqual(3);
    expect(new Set(guide.steps.map((step) => step.id)).size).toBe(guide.steps.length);
    for (const step of guide.steps) {
      expect(step.id).toMatch(/^[a-z][a-z0-9-]+$/);
      expect(step.learn.length).toBeGreaterThan(35);
      expect(step.practice.length).toBeGreaterThan(35);
      expect(step.doneWhen.length).toBeGreaterThan(35);
      expect(step.resources.length).toBeGreaterThan(0);
      for (const key of step.resources) expect(findDoc(key), key).toBeDefined();
      for (const link of step.references ?? []) expect(new URL(link.href).protocol).toBe('https:');
    }
    expect(guide.steps.some((step) => step.resources.some((key) => key.startsWith('lesson:')))).toBe(true);
    for (const key of guide.preparation ?? []) expect(findDoc(key), key).toBeDefined();
  });

  it('keeps the Python milestone first and round-trips checklist progress in version 2', () => {
    const guide = guidedRoadmap('ai-engineer')!;
    expect(guide.steps[0]?.id).toBe('python');
    const listId = roadmapListId('ai-engineer');
    const p = toggleChecklistItem(emptyProgress(), listId, 'python', new Date('2026-12-08T12:00:00Z'));
    expect(parseProgress(p).checklists[listId]).toEqual(['python']);
    expect(parseProgress(p).checklists[roadmapListId('cloud')]).toBeUndefined();
  });
});
