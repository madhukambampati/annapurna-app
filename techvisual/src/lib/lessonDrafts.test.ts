import { afterEach, describe, expect, it, vi } from 'vitest';
import { draftPosition } from '../data/draftPosition';
import { emptyProgress } from '../platform/progress/model';
import { storage, STORAGE_KEYS } from './storage';
import { discardDraft, draftSaveFailed, draftSnapshot, lessonDraft, parseDrafts, writeDraftField } from './lessonDrafts';

const id = 'variables-types-memory';
const workshop = 'visual-practice';

afterEach(() => {
  vi.restoreAllMocks();
  storage.remove(STORAGE_KEYS.lessonDrafts);
  discardDraft(id);
});

describe('bounded local lesson drafts', () => {
  it('ignores damaged data and untrusted section links, preserving progress', () => {
    const before = storage.get(STORAGE_KEYS.progress);
    for (const raw of ['not json', '[null]', '{}', 'x'.repeat(330000),
      JSON.stringify([{ lessonId: id, active: 'https://example.org', fields: {} }])]) {
      storage.set(STORAGE_KEYS.lessonDrafts, raw);
      expect(lessonDraft(id)).toBeUndefined();
    }
    expect(writeDraftField(id, workshop, 'stage', 42)).toBe(true);
    expect(draftPosition(lessonDraft(id)!, emptyProgress())).toMatchObject({ step: 1, completed: 0 });
    expect(storage.get(STORAGE_KEYS.progress)).toEqual(before);
  });

  it('keeps the last good draft when storage is unavailable or a field exceeds the budget', () => {
    writeDraftField(id, workshop, 'editor', { source: 'tickets = 3' });
    const saved = draftSnapshot();
    expect(writeDraftField(id, workshop, 'editor', 'z'.repeat(70000))).toBe(false);
    expect(draftSaveFailed()).toBe(true);
    vi.spyOn(storage, 'set').mockReturnValueOnce(false);
    expect(writeDraftField(id, workshop, 'stage', 1)).toBe(false);
    expect(draftSnapshot()).toBe(saved);
    expect(writeDraftField(id, workshop, 'stage', 2)).toBe(true);
    expect(draftSaveFailed()).toBe(false);
  });

  it('falls back to the workshop after grading and removes just one lesson on restart', () => {
    writeDraftField(id, workshop, 'verified', 4);
    writeDraftField(id, workshop, 'highest', 4);
    writeDraftField(id, workshop, 'stage', 4);
    writeDraftField('ip-subnets', 'guided-practice', 'stage', 2);
    writeDraftField(id, 'quiz', 'choices', [0]);
    expect(lessonDraft(id)?.active).toBe('quiz');
    writeDraftField(id, 'quiz', 'choices', undefined);
    expect(draftPosition(lessonDraft(id)!, emptyProgress())).toMatchObject({ step: 5, completed: 4, stage: 'Practise' });
    expect(discardDraft(id)).toBe(true);
    expect(lessonDraft(id)).toBeUndefined();
    expect(lessonDraft('ip-subnets')?.active).toBe('guided-practice');
  });

  it('evicts oldest drafts first by both count and combined size', () => {
    for (let i = 0; i < 26; ++i) writeDraftField('lesson-' + i, 'diagram', 'speed', 1);
    expect(parseDrafts(draftSnapshot())).toHaveLength(24);
    expect(lessonDraft('lesson-1')).toBeUndefined();
    for (let i = 0; i < 8; ++i) writeDraftField('lesson-' + i, workshop, 'editor', 'x'.repeat(60000));
    expect(draftSnapshot()!.length).toBeLessThanOrEqual(320 * 1024);
    expect(lessonDraft('lesson-2')).toBeUndefined();
    expect(lessonDraft('lesson-7')).toBeDefined();
  });
});
