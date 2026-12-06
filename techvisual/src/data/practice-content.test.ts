import { describe, expect, it } from 'vitest';
import { CAREER_PATHS } from './careers';
import { CATALOG } from './catalog';
import { checklistLength } from './checklists';
import { isItemDone } from './completion';
import { PROJECTS, projectListId } from './projects';
import { TOPICS } from './topics';
import { TICKETS, ticketListId } from './workplace';
import { emptyProgress, toggleChecklistItem } from '../platform/progress/model';

const published = new Set(CATALOG.map((d) => d.key as string));
const topics = new Set(TOPICS.map((t) => t.id));
const paths = new Set(CAREER_PATHS.map((p) => p.id));
const ID = /^[a-z0-9][a-z0-9-]*$/;

describe('projects', () => {
  it('have unique ids', () => expect(new Set(PROJECTS.map((p) => p.id)).size).toBe(PROJECTS.length));
  it.each(PROJECTS.map((p) => [p.id, p] as const))('%s is complete and links resolve', (_id, p) => {
    expect(topics.has(p.topic)).toBe(true);
    for (const id of p.paths) expect(paths.has(id), id).toBe(true);
    expect(p.requirements.length).toBeGreaterThanOrEqual(3);
    expect(p.steps.length).toBeGreaterThanOrEqual(4);
    expect(new Set(p.steps.map((s) => s.id)).size).toBe(p.steps.length);
    for (const s of p.steps) expect(s.id).toMatch(ID);
    for (const k of p.practice) expect(published.has(k), k).toBe(true);
    expect(checklistLength(projectListId(p.id))).toBe(p.steps.length);
  });
});

describe('workplace tickets', () => {
  it('have unique ids and keys', () => {
    expect(new Set(TICKETS.map((t) => t.id)).size).toBe(TICKETS.length);
    expect(new Set(TICKETS.map((t) => t.key)).size).toBe(TICKETS.length);
  });
  it.each(TICKETS.map((t) => [t.id, t] as const))('%s is complete and links resolve', (_id, t) => {
    expect(topics.has(t.topic)).toBe(true);
    for (const id of t.paths) expect(paths.has(id), id).toBe(true);
    expect(t.acceptance.length).toBeGreaterThanOrEqual(3);
    for (const a of t.acceptance) expect(a.id).toMatch(ID);
    expect(t.reference.length).toBeGreaterThan(0);
    for (const k of t.practice) expect(published.has(k), k).toBe(true);
  });
  it('a ticket counts as done when every criterion is ticked', () => {
    const t = TICKETS[0]!;
    let p = emptyProgress();
    for (const a of t.acceptance) p = toggleChecklistItem(p, ticketListId(t.id), a.id, new Date());
    expect(isItemDone(p, `workplace:${t.id}`)).toBe(true);
  });
});
