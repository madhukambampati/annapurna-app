import { describe, expect, it } from 'vitest';
import { gradeQuiz, questionProblems, seededShuffle, selectOption, type QuizQuestion } from '../quiz/quiz';
import { graphProblems, learningOrder, recommendNext, skillStatuses, type GraphSkill } from '../roadmap/roadmap';
import { MAX_QUERY_LENGTH, search, tokenize, type SearchDoc } from '../search/search';

describe('search', () => {
  const docs: SearchDoc[] = [
    { key: 'lesson:a', kind: 'lesson', title: 'Kubernetes self-healing', summary: 'Pods move when a node fails.', tags: ['k8s', 'pods'], url: '/a', level: 'intermediate', topic: 'kubernetes' },
    { key: 'lesson:b', kind: 'lesson', title: 'Docker images', summary: 'Images and containers, used by Kubernetes.', tags: ['containers'], url: '/b', level: 'beginner', topic: 'docker' },
    { key: 'topic:c', kind: 'topic', title: 'Networking', summary: 'DNS, TCP and HTTP.', tags: [], url: '/c', topic: 'networking' },
  ];
  it('tokenizes case- and punctuation-insensitively', () => {
    expect(tokenize('  Self-Healing, K8S! ')).toEqual(expect.arrayContaining(['self', 'healing', 'k8s']));
  });
  it('ranks title matches above summary matches and requires every token', () => {
    expect(search(docs, 'kubernetes').map((h) => h.doc.key)).toEqual(['lesson:a', 'lesson:b']);
    expect(search(docs, 'kubernetes dns')).toEqual([]);
  });
  it('applies filters and ignores empty or oversized queries safely', () => {
    expect(search(docs, 'kubernetes', { levels: ['beginner'] }).map((h) => h.doc.key)).toEqual(['lesson:b']);
    expect(search(docs, 'dns', { kinds: ['lesson'] })).toEqual([]);
    expect(search(docs, '')).toHaveLength(docs.length); // empty query browses everything (filters still apply)
    expect(() => search(docs, 'a'.repeat(MAX_QUERY_LENGTH * 50))).not.toThrow();
  });
});

describe('quiz engine', () => {
  const qs: QuizQuestion[] = [
    { id: 'one', prompt: 'P', options: ['a', 'b', 'c'], correct: [1], explanation: 'Because b is right here.', topic: 't1' },
    { id: 'multi', prompt: 'P', options: ['a', 'b', 'c'], correct: [0, 2], explanation: 'Because a and c are right.', topic: 't2' },
  ];
  it('grades exact sets and reports per-topic results', () => {
    const r = gradeQuiz(qs, { one: [1], multi: [2, 0] });
    expect(r.score).toBe(2);
    expect(gradeQuiz(qs, { one: [1], multi: [0] }).byTopic).toEqual({ t1: { correct: 1, total: 1 }, t2: { correct: 0, total: 1 } });
    expect(gradeQuiz(qs, { one: [1, 99] }).score).toBe(1);
  });
  it('selects like radios for single answers and checkboxes for multiple', () => {
    let a = selectOption({}, qs[0]!, 0);
    a = selectOption(a, qs[0]!, 1);
    expect(a.one).toEqual([1]);
    a = selectOption(selectOption(a, qs[1]!, 2), qs[1]!, 0);
    expect(a.multi).toEqual([0, 2]);
    expect(selectOption(a, qs[1]!, 0).multi).toEqual([2]);
  });
  it('flags malformed questions', () => {
    expect(questionProblems(qs[0]!)).toEqual([]);
    expect(questionProblems({ ...qs[0]!, correct: [7] }).length).toBeGreaterThan(0);
    expect(questionProblems({ ...qs[0]!, options: ['only'] }).length).toBeGreaterThan(0);
  });
  it('shuffles deterministically by seed without losing items', () => {
    const items = [1, 2, 3, 4, 5, 6];
    expect(seededShuffle(items, 7)).toEqual(seededShuffle(items, 7));
    expect([...seededShuffle(items, 7)].sort()).toEqual(items);
  });
});

describe('roadmap engine', () => {
  const g: GraphSkill[] = [
    { id: 'basics', prerequisites: [], resources: ['r1'] },
    { id: 'mid', prerequisites: ['basics'], resources: ['r2', 'r3'] },
    { id: 'future', prerequisites: [], resources: [] },
    { id: 'adv', prerequisites: ['mid', 'future'], resources: ['r4'] },
  ];
  it('detects unknown prerequisites and cycles', () => {
    expect(graphProblems(g)).toEqual([]);
    expect(graphProblems([{ id: 'x', prerequisites: ['y'], resources: [] }])[0]).toMatch(/unknown prerequisite/);
    expect(graphProblems([{ id: 'x', prerequisites: ['y'], resources: [] }, { id: 'y', prerequisites: ['x'], resources: [] }]).join()).toMatch(/cycle/);
  });
  it('orders prerequisites first, including transitive ones', () => {
    expect(learningOrder(g, ['adv'])).toEqual(['basics', 'mid', 'future', 'adv']);
  });
  it('derives statuses; planned prerequisites do not lock', () => {
    const s = skillStatuses(g, (r) => r === 'r1' || r === 'r2');
    expect(s.basics?.status).toBe('done');
    expect(s.mid?.status).toBe('inProgress');
    expect(s.future?.status).toBe('planned');
    expect(s.adv?.status).toBe('locked');
    expect(skillStatuses(g, (r) => r !== 'r4').adv?.status).toBe('available');
    expect(recommendNext(learningOrder(g, ['adv']), s)).toBe('mid');
  });
});
