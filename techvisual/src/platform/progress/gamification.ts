/**
 * Gamification (pure): XP, levels, streaks and achievements are derived from
 * progress on every render, so they always agree with what was actually done
 * and cannot be edited into an inconsistent state. Everything is local: there
 * is no leaderboard and no comparison with other learners.
 */

import { bestAssessments, finishedStudy, localDay, type Progress } from './model';

export const XP_RULES = {
  section: 10,
  lessonComplete: 40,
  quizPerCorrect: 5,
  labComplete: 100,
  labTask: 15,
  scenarioSolved: 80,
  scenarioHintCost: 10,
  scenarioMin: 30,
  /** Checklists are ticked by the learner with no check, so they earn no XP (QA TV-014). */
  checklistItem: 0,
  assessmentPassed: 100,
} as const;

/** An assessment counts as passed at 70% or more. */
export const PASS_RATIO = 0.7;

export function xpBreakdown(p: Progress) {
  const lessons = Object.entries(p.lessons).reduce(
    (sum, [id, l]) => sum + l.sections.length * XP_RULES.section + (finishedStudy(p, id) ? XP_RULES.lessonComplete : 0),
    0,
  );
  const quizzes = Object.values(p.quizzes).reduce((s, q) => s + q.best * XP_RULES.quizPerCorrect, 0);
  const labs = Object.values(p.labs).reduce((s, l) => s + l.tasks.length * XP_RULES.labTask + (l.completedAt ? XP_RULES.labComplete : 0), 0);
  const scenarios = Object.values(p.scenarios).reduce(
    (s, sc) => s + Math.max(XP_RULES.scenarioMin, XP_RULES.scenarioSolved - sc.hintsUsed * XP_RULES.scenarioHintCost),
    0,
  );
  const checklists = Object.values(p.checklists).reduce((s, items) => s + items.length * XP_RULES.checklistItem, 0);
  // Only the best passing attempt per assessment counts, so retakes do not farm XP.
  const passed = [...bestAssessments(p).values()].filter(a => a.score / a.total >= PASS_RATIO);
  const assessments = passed.length * XP_RULES.assessmentPassed;
  return { lessons, quizzes, labs, scenarios, checklists, assessments, total: lessons + quizzes + labs + scenarios + checklists + assessments };
}

/** Checklist items ticked: shown as self-reported progress, not XP. */
export function checklistItemsTicked(p: Progress) {
  return Object.values(p.checklists).reduce((s, items) => s + items.length, 0);
}

export const totalXp = (p: Progress) => xpBreakdown(p).total;

/** XP needed to reach each level (index 0 = level 1). */
export const LEVEL_THRESHOLDS = [0, 100, 250, 500, 850, 1300, 1900, 2600, 3500, 4600, 6000] as const;

export function levelFor(xp: number): { level: number; current: number; next: number | null } {
  let i = 0;
  while (i + 1 < LEVEL_THRESHOLDS.length && xp >= LEVEL_THRESHOLDS[i + 1]!) i++;
  return { level: i + 1, current: LEVEL_THRESHOLDS[i]!, next: LEVEL_THRESHOLDS[i + 1] ?? null };
}

const dayBefore = (day: string) => {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number];
  return localDay(new Date(y, m - 1, d - 1));
};

/**
 * Current streak: consecutive active days ending today, or ending yesterday
 * (so the streak is not shown as broken before the learner has studied today).
 */
export function currentStreak(days: readonly string[], now: Date): number {
  const set = new Set(days);
  let day = localDay(now);
  if (!set.has(day)) day = dayBefore(day);
  let n = 0;
  while (set.has(day)) {
    n++;
    day = dayBefore(day);
  }
  return n;
}

export function longestStreak(days: readonly string[]): number {
  const sorted = [...new Set(days)].sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of sorted) {
    run = prev !== null && dayBefore(d) === prev ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  earned: (p: Progress) => boolean;
}

const completedLessons = (p: Progress) => Object.keys(p.lessons).filter((id) => finishedStudy(p, id)).length;

export const ACHIEVEMENTS: readonly Achievement[] = [
  { id: 'first-steps', title: 'First steps', description: 'Finish any part of a lesson.', earned: (p) => Object.values(p.lessons).some((l) => l.sections.length > 0) },
  { id: 'lesson-complete', title: 'Lesson complete', description: 'Finish every part of one lesson, including its quiz.', earned: (p) => completedLessons(p) >= 1 },
  { id: 'five-lessons', title: 'Five lessons', description: 'Finish five complete lessons.', earned: (p) => completedLessons(p) >= 5 },
  { id: 'quiz-perfect', title: 'Full marks', description: 'Score 100% on any quiz.', earned: (p) => Object.values(p.quizzes).some((q) => q.best === q.total) },
  { id: 'lab-complete', title: 'Hands on', description: 'Complete every task in a lab.', earned: (p) => Object.values(p.labs).some((l) => !!l.completedAt) },
  { id: 'first-incident', title: 'On call', description: 'Solve a troubleshooting scenario.', earned: (p) => Object.keys(p.scenarios).length >= 1 },
  { id: 'no-hints', title: 'Root cause, no hints', description: 'Solve a scenario without hints or wrong answers.', earned: (p) => Object.values(p.scenarios).some((s) => s.hintsUsed === 0 && s.wrongAttempts === 0) },
  { id: 'five-incidents', title: 'Incident veteran', description: 'Solve five troubleshooting scenarios.', earned: (p) => Object.keys(p.scenarios).length >= 5 },
  { id: 'assessment-passed', title: 'Assessed', description: 'Pass an assessment with 70% or more.', earned: (p) => [...bestAssessments(p).values()].some((a) => a.score / a.total >= PASS_RATIO) },
  { id: 'streak-3', title: 'Three-day streak', description: 'Learn on three days in a row.', earned: (p) => longestStreak(p.activityDays) >= 3 },
  { id: 'streak-7', title: 'Seven-day streak', description: 'Learn on seven days in a row.', earned: (p) => longestStreak(p.activityDays) >= 7 },
  { id: 'path-chosen', title: 'Direction set', description: 'Choose a career path to follow.', earned: (p) => !!p.careerPath },
];

export const earnedAchievements = (p: Progress) => ACHIEVEMENTS.filter((a) => a.earned(p));
