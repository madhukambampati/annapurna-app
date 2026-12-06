import { describe, expect, it } from 'vitest';
import { graphProblems } from '../platform/roadmap/roadmap';
import { CAREER_PATHS, pathSkills } from './careers';
import { CATALOG } from './catalog';
import { NAV_ITEMS } from './nav';
import { SKILLS } from './skills';
import { TOPICS } from './topics';
import { parseItemKey } from './types';
import { LESSONS } from '../lessons/registry';

describe('skill graph and career paths', () => {
  it('the skill graph has no unknown prerequisites or cycles', () => {
    expect(graphProblems(SKILLS)).toEqual([]);
  });

  it('every skill resource is a valid key and every published one resolves', () => {
    const keys = new Set(CATALOG.map((d) => d.key as string));
    for (const s of SKILLS) {
      for (const r of s.resources) {
        expect(parseItemKey(r), `${s.id}: ${r}`).not.toBeNull();
        if (r.startsWith('lesson:')) expect(keys.has(r), `${s.id}: ${r}`).toBe(true);
      }
      expect(TOPICS.some((t) => t.id === s.topic), `${s.id} topic`).toBe(true);
    }
  });

  it('there are 22 career paths with unique ids, known skills and valid related paths', () => {
    expect(CAREER_PATHS).toHaveLength(22);
    const ids = new Set(CAREER_PATHS.map((p) => p.id));
    expect(ids.size).toBe(22);
    for (const p of CAREER_PATHS) {
      for (const s of pathSkills(p)) expect(SKILLS.some((k) => k.id === s), `${p.id}: ${s}`).toBe(true);
      expect(new Set(pathSkills(p)).size, `${p.id} duplicate skills`).toBe(pathSkills(p).length);
      for (const r of p.related) expect(ids.has(r), `${p.id} related ${r}`).toBe(true);
      expect(p.summary.length).toBeGreaterThan(20);
    }
  });

  it('priority paths are focus paths with full prose', () => {
    for (const id of ['qa-automation', 'devops', 'cloud', 'ai-engineer', 'agentic-ai']) {
      const p = CAREER_PATHS.find((x) => x.id === id)!;
      expect(p.focus).toBe(true);
      expect(p.intro.length).toBeGreaterThanOrEqual(2);
      expect(p.completion.length).toBeGreaterThan(0);
      expect(p.portfolio.length).toBeGreaterThan(0);
    }
  });
});

describe('catalogue', () => {
  it('has unique keys and URLs and includes every lesson and topic', () => {
    expect(new Set(CATALOG.map((d) => d.key)).size).toBe(CATALOG.length);
    expect(new Set(CATALOG.map((d) => d.url)).size).toBe(CATALOG.length);
    for (const l of LESSONS) expect(CATALOG.some((d) => d.key === `lesson:${l.id}`)).toBe(true);
    for (const t of TOPICS) expect(CATALOG.some((d) => d.key === `topic:${t.id}`)).toBe(true);
  });

  it('navigation links are internal paths', () => {
    for (const n of NAV_ITEMS) expect(n.path).toMatch(/^\/[a-z0-9/-]*$/);
  });
});
