import { describe, expect, it } from 'vitest';
import { CAREER_PATHS } from './careers';
import { CAREER_READINESS } from './careerReadiness';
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

describe('career readiness', () => {
  it('offers linked guidance for each published career', () => {
    expect(Object.keys(CAREER_READINESS).sort()).toEqual(CAREER_PATHS.map(({ id }) => id).sort());
    for (const path of CAREER_PATHS) {
      const readiness = CAREER_READINESS[path.id]!;
      expect(readiness.instruction.length).toBeGreaterThan(45);
      for (const resource of readiness.resources) expect(findDoc(resource), path.id).toBeDefined();
      for (const step of guidedRoadmap(path.id)!.steps) {
        if (!step.completedByPath) continue;
        expect(step.completedByPath).not.toBe(path.id);
        expect(guidedRoadmap(step.completedByPath)?.steps.length).toBeGreaterThan(0);
        expect(step.resources).toContain(`path:${step.completedByPath}`);
      }
    }
  });

  it('requires manual QA before the existing coding milestones while keeping their IDs', () => {
    const automation = guidedRoadmap('qa-automation')!;
    expect(automation.steps.map((s) => s.id)).toEqual(['manual-qa', 'cases', 'api-ui', 'ci']);
    expect(automation.steps[0]?.completedByPath).toBe('qa-engineer');
    expect(guidedRoadmap('qa-engineer')!.steps.some((step) => step.resources.includes('project:checkout-browser-automation'))).toBe(true);
  });
});
