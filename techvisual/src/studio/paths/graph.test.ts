import { describe, expect, it } from 'vitest';
import { CAREER_PATHS, findPath } from '../../data/careers';
import { journey } from '../../data/journey';
import { findLabEntry } from '../../data/labIndex';
import { pathCriteria } from '../../data/pathCriteria';
import { SCENARIOS } from '../../data/scenarios';
import { findStudyLink } from '../../data/studyLinks';
import { TICKETS } from '../../data/workplace';
import { findLesson } from '../../lessons/registry';
import { emptyProgress } from '../../platform/progress/model';
import { requires } from '../catalog';
import { applied } from '../titles';
import { requested } from '../types';
import { bridges } from './bridges';
import { coaching } from './coaching';
import { trackHead, tracks } from './index';
import { foundationLessons } from './plan';
import { pathWorkload, taskMinutes } from './workload';

describe('specialization graph', () => {
  it('places all requested experiments on guided routes', () => {
    expect(new Set(tracks.map(t => t.id)).size).toBe(10);
    expect(tracks.flatMap(t => t.modules)).toEqual(expect.arrayContaining(requested));
    expect(Object.keys(coaching).sort()).toEqual(tracks.map(t => t.id).sort());
  });

  it.each(tracks)('resolves each foundation, dependency and project for $id', track => {
    const head = trackHead(track);
    expect(head.breadcrumbs?.at(-1)?.path).toBe('/specializations/' + track.id);
    expect(head.path).toBe(head.breadcrumbs?.at(-1)?.path);
    expect(findPath(track.next)).toBeDefined();
    expect(findPath(track.base)).toBeDefined();
    const lessons = new Set<string>();
    for (const item of foundationLessons(track)) {
      for (const id of item.prerequisites) expect(lessons.has(id), item.id + ' needs ' + id).toBe(true);
      lessons.add(item.id);
    }
    expect(lessons.size).toBeGreaterThan(0);
    const seen = new Set<string>();
    for (const stage of track.stages) {
      expect(stage.modules.length).toBeGreaterThan(0);
      for (const id of stage.modules) {
        expect(seen.has(id)).toBe(false);
        for (const prior of requires[id] ?? []) expect(seen.has(prior), id + ' requires ' + prior).toBe(true);
        seen.add(id);
      }
    }
    expect([...seen]).toEqual(track.modules);
    expect(applied.filter(a => a.id === track.id).map(a => a.kind)).toEqual(['case', 'project']);
  });
});

describe('legacy paths', () => {
  it('keeps incident and workplace estimates synchronized without loading their solution banks on the page', () => {
    expect(taskMinutes).toEqual(Object.fromEntries([
      ...SCENARIOS.map(s => ['scenario:' + s.id, s.minutes]),
      ...TICKETS.map(s => ['workplace:' + s.id, s.minutes]),
    ]));
  });

  it.each(CAREER_PATHS)('includes all declared resources once and in prerequisite order for $id', path => {
    const bridge = bridges[path.id]!;
    expect(bridge.challenge).toBeTruthy();
    if (bridge.track) expect(tracks.find(track => track.id === bridge.track)?.modules).toContain(bridge.module);
    if (bridge.incident) expect(applied.some(a => a.id === bridge.incident && a.kind === 'case')).toBe(true);
    const { keys, minutes } = pathWorkload(path);
    expect(new Set(keys).size).toBe(keys.length);
    const p = emptyProgress();
    const scheduled = journey(path.id, p).steps.flatMap(s => s.resources);
    const required = pathCriteria(path, p).flatMap(c => c.items.map(i => i.key));
    for (const item of [...scheduled, ...required]) {
      if (item.startsWith('path:')) {
        for (const step of journey(item.slice(5), p).steps) expect(keys).toEqual(expect.arrayContaining(step.resources));
      } else expect(keys).toContain(item);
    }
    const expected = keys.reduce((sum, key, at) => {
      const [kind, id] = key.split(':');
      expect(findStudyLink(key)).toBeDefined();
      const entry = kind === 'lesson' ? findLesson(id!) : kind === 'lab' ? findLabEntry(id!) : undefined;
      for (const prerequisite of entry?.prerequisites ?? []) expect(keys.slice(0, at)).toContain('lesson:' + prerequisite);
      if (entry) return sum + entry.minutes;
      if (kind === 'assessment' || kind === 'interview') return sum + 30;
      if (kind === 'project') return sum + 90;
      return sum + taskMinutes[key]!;
    }, 0);
    expect(minutes).toBe(expected);
    expect(minutes).toBeGreaterThan(0);
  });
});
