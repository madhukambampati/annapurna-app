import { describe, expect, it } from 'vitest';
import {
  createAgentState, readInjectedPage, RUNAWAY_CAP, runAgent, runReminder, setApproval, setStepLimit, setWeatherDown, STEP_LIMIT, TASKS,
  TOOLS, type ToolId,
} from './sim';

const task = (id: string) => TASKS.find((t) => t.id === id)!;
const all = new Set<ToolId>(TOOLS);
const without = (tool: ToolId) => new Set<ToolId>(TOOLS.filter((t) => t !== tool));

describe('agent loop', () => {
  it('calls each needed tool in order, then answers: one model call per step', () => {
    const run = runAgent(task('reminder'), all, 6);
    expect(run.steps).toEqual([{ kind: 'call', tool: 'weather' }, { kind: 'call', tool: 'calendar' }, { kind: 'answer' }]);
    expect(run).toMatchObject({ status: 'done', modelCalls: 3, toolCalls: 2 });
    expect(runAgent(task('email'), all, 6)).toMatchObject({ status: 'done', modelCalls: 4, toolCalls: 3 });
  });

  it('stops honestly when a needed tool is missing', () => {
    const run = runAgent(task('reminder'), without('calendar'), 6);
    expect(run.steps.map((s) => s.kind)).toEqual(['call', 'missing']);
    expect(run).toMatchObject({ status: 'missingTool', toolCalls: 1 });
    // A tool the task does not need makes no difference.
    expect(runAgent(task('weather'), without('email'), 6).status).toBe('done');
  });

  it('a small step budget stops the run before the answer', () => {
    expect(runAgent(task('email'), all, 3)).toMatchObject({ status: 'stepLimit', modelCalls: 3, toolCalls: 3 });
    expect(runAgent(task('reminder'), all, 1).steps.map((s) => s.kind)).toEqual(['call', 'limit']);
    expect(runAgent(task('weather'), all, 2).status).toBe('done');
  });
});

describe('break it', () => {
  it('a healthy run takes three model calls', () => {
    const s = runReminder(createAgentState());
    expect(s.events.at(-1)).toMatchObject({ type: 'done', calls: 3 });
    expect(s.totalCalls).toBe(3);
  });

  it('a failing tool runs away without a step limit and stops cleanly with one', () => {
    const down = setWeatherDown(createAgentState(), true);
    expect(runReminder(down).events.at(-1)).toMatchObject({ type: 'runaway', calls: RUNAWAY_CAP });
    expect(runReminder(setStepLimit(down, true)).events.at(-1)).toMatchObject({ type: 'stopped', calls: STEP_LIMIT });
    expect(runReminder(setWeatherDown(down, false)).events.at(-1)!.type).toBe('done');
    expect(down.events.map((e) => e.type)).toEqual(['down']);
  });

  it('prompt injection succeeds unless risky actions need approval', () => {
    expect(readInjectedPage(createAgentState()).events.at(-1)!.type).toBe('injected');
    expect(readInjectedPage(setApproval(createAgentState(), true)).events.at(-1)!.type).toBe('blocked');
  });
});
