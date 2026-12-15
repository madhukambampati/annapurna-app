import { describe, expect, it } from 'vitest';
import { CATALOG } from '../../data/catalog';
import { ASSESSMENTS } from '../../data/assessments';
import { drawQuestions } from '../../data/assessmentBank';
import { isItemDone } from '../../data/completion';
import { LABS } from '../../data/labs';
import { checklistIds, publishedKey } from '../progress/catalogue';
import { gradeQuiz } from '../quiz/quiz';
import { earnedAchievements, totalXp } from '../progress/gamification';
import {
  addAssessment, bestAssessments, exportProgress, emptyProgress, importProgress, loadFromRaw,
  parseProgress, type AssessmentAttempt, type Progress,
} from '../progress/model';

const now = new Date('2026-12-15T09:00:00.000Z');
const at = now.toISOString();
const ai: AssessmentAttempt = { id: 'ai-engineering', score: 15, total: 15, at, byTopic: { ai: { correct: 15, total: 15 } } };
const miss: AssessmentAttempt = { id: 'aws', score: 0, total: 15, at, byTopic: { cloud: { correct: 0, total: 15 } } };
const restore = (p: Progress) => importProgress(exportProgress(p, now), now);

describe('bounded history and backup integrity', () => {
  it('keeps the first pass, XP, best score and badge past attempts 99–102 and across reload and restore', () => {
    let p = addAssessment(emptyProgress(), ai, now);
    for (let n = 2; n <= 102; n++) {
      p = addAssessment(p, miss, now);
      if (n < 99) continue;
      expect(p.assessments).toHaveLength(Math.min(n, 100));
      const loaded = loadFromRaw(JSON.stringify(p), null, now);
      expect(restore(loaded)).toEqual({ ok: true, progress: p });
      expect(bestAssessments(loaded).get(ai.id)).toEqual(ai);
      expect(totalXp(loaded)).toBe(100);
      expect(earnedAchievements(loaded).map(x => x.id)).toContain('assessment-passed');
      expect(isItemDone(loaded, 'assessment:ai-engineering')).toBe(true);
    }
    expect(p.assessments).not.toContainEqual(ai);
    expect(p.assessmentBests).toHaveLength(2);
    expect(totalXp(addAssessment(p, ai, now))).toBe(100);
  });

  it('accepts existing v2 exports and real draws from all assessment pools', () => {
    const p = emptyProgress();
    for (const a of ASSESSMENTS) {
      const questions = drawQuestions(a, 37);
      const { score, total, byTopic } = gradeQuiz(questions, Object.fromEntries(questions.map(q => [q.id, q.correct])));
      p.assessments.push({ id: a.id, at, score, total, byTopic });
    }
    expect(restore(p)).toEqual({ ok: true, progress: p });
    expect(totalXp(p)).toBe(100 * ASSESSMENTS.length);
  });

  it('allows a real calendar day in another time zone, but no day beyond UTC+14', () => {
    const atMidnightInIndia = new Date('2026-12-14T18:30:00Z');
    const p = { ...emptyProgress(), activityDays: ['2026-12-15'] };
    const load = () => importProgress(exportProgress(p, atMidnightInIndia), atMidnightInIndia);
    expect(load()).toEqual({ ok: true, progress: p });
    p.activityDays.push('2026-12-16');
    expect(load().ok).toBe(false);
  });

  it('preserves earlier five-question results only for the three original short assessments', () => {
    for (const id of ['aws', 'azure', 'etl-testing', 'ai-engineering']) {
      const topic = id === 'etl-testing' ? 'data-engineering' : id === 'ai-engineering' ? 'ai' : 'cloud';
      const entry = { id, score: 4, total: 5, at, byTopic: { [topic]: { correct: 4, total: 5 } } };
      const p = { ...emptyProgress(), assessments: [entry] };
      if (id === 'ai-engineering') {
        expect(restore(p).ok).toBe(false);
      } else {
        expect(restore(p)).toEqual({ ok: true, progress: p });
        expect(totalXp(loadFromRaw(JSON.stringify(p), null, now))).toBe(100);
      }
    }
  });

  it('round-trips every real activity key, lab task, assignment and work checklist', () => {
    const p = emptyProgress();
    for (const doc of CATALOG) {
      expect(publishedKey(doc.key), doc.key).toBe(true);
      p.bookmarks.push(doc.key);
      if (['workplace', 'project', 'interview'].includes(doc.kind)) {
        const list = doc.key.replace(':', '-');
        const ids = checklistIds(list)!;
        p.checklists[list] = ids.map((_, i) => 'made-up-' + i);
        expect(isItemDone(p, doc.key)).toBe(false);
        expect(restore(p).ok).toBe(false);
        p.checklists[list] = [...ids];
        expect(isItemDone(p, doc.key)).toBe(true);
      }
      if (doc.kind === 'lesson') {
        const key = doc.key.replace(':', '-') + '-assignment';
        p.checklists[key] = [...checklistIds(key)!];
      }
    }
    p.checklists['lesson-canary-releases-rollout'] = ['hold', 'promote'];
    for (const lab of LABS) p.labs[lab.id] = { tasks: lab.tasks.map(t => t.id), completedAt: at };
    expect(restore(p)).toEqual({ ok: true, progress: p });
  });

  it('rejects impossible scores and topic distributions in both recent and archived attempts', () => {
    for (const bad of [
      { ...ai, total: 0, score: 0 }, { ...ai, score: 1, total: 1 }, { ...ai, id: 'arbitrary' },
      { ...ai, at: '2026-02-30T12:00:00.000Z' }, { ...ai, score: 14 },
      { ...ai, byTopic: { cloud: { correct: 15, total: 15 } } },
      { ...ai, byTopic: {} }, { ...ai, byTopic: { ai: { correct: 15, total: 15 }, cloud: { correct: 0, total: 0 } } },
    ]) {
      for (const key of ['assessments', 'assessmentBests']) {
        const p = { ...emptyProgress(), [key]: [bad] };
        expect(restore(p)).toEqual({ ok: false, error: 'invalidRecords' });
        expect(totalXp(parseProgress(p, now))).toBe(0);
      }
    }
  });

  it('salvages genuine local activity but never replaces existing work with a damaged file', () => {
    const bad: Progress = {
      ...emptyProgress(), lessons: { ghost: { sections: ['diagram'] } },
      activityDays: ['2026-02-30', '2100-01-01', '2024-02-29'],
      quizzes: { 'lesson-rag': { attempts: 0, total: 5, best: 5, last: at } },
      scenarios: { pretend: { solvedAt: at, hintsUsed: 0, wrongAttempts: 0 } },
      labs: { 'kubernetes-cluster': { tasks: ['pretend'], completedAt: at } },
      checklists: { 'interview-devops': ['pretend'] }, careerPath: 'fictional',
    };
    expect(restore(bad)).toEqual({ ok: false, error: 'invalidRecords' });
    const clean = parseProgress(bad, now);
    expect(totalXp(clean)).toBe(0);
    expect(earnedAchievements(clean)).toEqual([]);
    expect(clean.activityDays).toEqual(['2024-02-29']);
    expect(clean.labs['kubernetes-cluster']?.completedAt).toBeUndefined();
  });
});
