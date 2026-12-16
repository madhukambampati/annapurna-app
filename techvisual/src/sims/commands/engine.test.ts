import { describe, expect, it } from 'vitest';
import { COMMAND_LABS, practiceMode } from '../../data/commandLabs';
import { clearLab, completeLabTask, completePractice, emptyProgress, exportProgress, importProgress, parseProgress } from '../../platform/progress/model';
import { xpBreakdown } from '../../platform/progress/gamification';
import { plan as linux } from '../linux/commandPlan';
import { plan as git } from '../git/commandPlan';
import { plan as docker } from '../docker/commandPlan';
import { plan as kubernetes } from '../kubernetes/commandPlan';
import { plan as sql } from '../database/commandPlan';
import { demonstration, freshAttempt, RUN_LIMIT, submit, undo, UNDO_LIMIT } from './engine';
import type { CommandPlan } from './plan';

function exerciseCases<W>(name: string, plan: CommandPlan<W>) {
  describe(name, () => {
    it('runs every demonstration command without touching the starting state', () => {
      const frames = demonstration(plan);
      expect(frames).toHaveLength(plan.guided.steps.length + 1);
      expect(frames[0]?.world).toEqual(plan.sim.initial());
      expect(frames.map(f => f.passed)).toEqual(frames.map((_, i) => i));
    });

    for (const exercise of [plan.guided, plan.challenge]) {
      it('earns one goal per verified result · ' + exercise.title, () => {
        let attempt = freshAttempt(plan);
        for (const [i, step] of exercise.steps.entries()) {
          expect(submit(plan, exercise, attempt, '  ')).toBe(attempt);
          for (const input of ['help', 'clear', 'badInput | reject', 'X'.repeat(301)]) {
            expect(submit(plan, exercise, attempt, input).current.passed).toBe(i);
          }
          const next = submit(plan, exercise, attempt, step.example);
          expect(next.current.passed, next.current.feedback?.message).toEqual(i + 1);
          expect(undo(next)).toEqual(attempt);
          attempt = next;
        }
        expect(submit(plan, exercise, attempt, 'help')).toBe(attempt);
      });
    }
  });
}

exerciseCases('Linux', linux);
exerciseCases('Git', git);
exerciseCases('Docker', docker);
exerciseCases('Kubernetes', kubernetes);
exerciseCases('SQL', sql);

it('supports undo after valid but off-target commands without losing earlier progress', () => {
  const first = submit(docker, docker.guided, freshAttempt(docker), 'docker images');
  const wrong = submit(docker, docker.guided, first, 'docker run -d --name web -p 80:8080 shop-web:1.0');
  expect(wrong.current.feedback?.message).toContain('8080 inside');
  expect(wrong.current.world.containers).toHaveLength(2);
  expect(wrong.current.passed).toBe(1);
  expect(undo(wrong)).toEqual(first);
});

it('bounds history and work and does not execute arbitrary text', () => {
  let state = freshAttempt(git);
  for (let i = 0; i < RUN_LIMIT + 3; i++) state = submit(git, git.guided, state, 'git status && invalid');
  expect(state.current.world).toEqual(git.sim.initial());
  expect(state.undo).toHaveLength(UNDO_LIMIT);
  expect(state.count).toBe(RUN_LIMIT);
  expect(state.current.feedback?.kind).toBe('error');
  expect(state.current.passed).toBe(0);
});

it('persists only manual completions and preserves lab tasks, XP and resets', () => {
  const now = new Date('2026-12-16T00:00:00Z');
  for (const id of COMMAND_LABS) {
    const guided = completePractice(emptyProgress(), id, 'guided', now);
    expect(completePractice(guided, id, 'guided', now)).toBe(guided);
    const practice = completePractice(guided, id, 'challenge', now);
    expect(practice.labs[id]?.tasks).toEqual([]);
    expect(practice.labs[id]?.completedAt).toBeUndefined();
    expect(xpBreakdown(practice).total).toBe(0);
    expect(importProgress(exportProgress(practice, now))).toEqual({ ok: true, progress: practice });
    expect(clearLab(practice, id).labs[id]).toBeUndefined();
    const withTask = completeLabTask(practice, id, 'example', ['example'], now);
    expect(withTask.labs[id]?.practice).toEqual(['guided', 'challenge']);
    expect(withTask.labs[id]?.completedAt).toBeDefined();
  }
});

it('rejects unsupported modes, invalid progress and practice on unrelated labs', () => {
  expect(practiceMode('#challenge')).toBe('challenge');
  expect(practiceMode('#unknown')).toBeUndefined();
  const invalid = { ...emptyProgress(), labs: {
    git: { tasks: [], practice: ['watch', 'watch', 5] },
    terraform: { tasks: [], practice: ['guided'] },
  } };
  expect(parseProgress(invalid).labs).toEqual({ git: { tasks: [] }, terraform: { tasks: [] } });
  expect(importProgress(JSON.stringify({ format: 'techvisual-progress', progress: invalid })).ok).toBe(false);
});
