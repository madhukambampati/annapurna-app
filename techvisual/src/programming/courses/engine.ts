import { hashString, seededShuffle, type QuizQuestion } from '../../platform/quiz/quiz';
import { codingTasks, examSize, phases } from '../progression';
import type { Trace } from '../types';
import { levels, type Topic, type Track } from './model';

export function trackKeys(track: Track) {
  return [
    ...track.topics.flatMap(t => phases.map(phase => phase + '-' + t.id)),
    ...codingTasks.map(id => 'task-' + id),
    ...track.project.checks.map((_, i) => 'project-' + (i + 1)),
  ];
}

// Never interpolate a typed expression into an executable program. Only authored
// alternatives are modelled. Replacement callbacks keep '$' literals intact.
export function listing(topic: Topic, sample: number, broken: boolean): string[] {
  return topic.code.replaceAll('@input', () => topic.samples[sample]![1])
    .replaceAll('@edit', () => topic.repair[broken ? 0 : 1]).split('\n');
}

export function walkthrough(topic: Topic, sample: number, broken: boolean): Trace {
  const { steps, result } = topic.run(sample, broken);
  return {
    lines: listing(topic, sample, broken),
    frames: steps.map(([line, state, note], i) => ({
      line, vars: { State: state }, note, output: i === steps.length - 1 ? result : '',
    })),
  };
}

export function predict(topic: Topic, sample: number, broken = false): QuizQuestion {
  const current = topic.run(sample, broken);
  const alternatives = [current.result, topic.run(sample, !broken).result, topic.run(sample === 0 ? 1 : 0, false).result];
  // More than one sample can deliberately exercise the same branch.
  const options = [...new Set([...alternatives, ...topic.samples.map((_, i) => topic.run(i, false).result)])].slice(0, 3);
  return {
    id: topic.id, prompt: 'Which result do you expect from this example?',
    options, correct: [0], topic: 'programming',
    context: listing(topic, sample, broken),
    explanation: current.steps.slice(-2).map(step => step[2]).join(' ') + (broken ? ' ' + topic.repair[2] : ''),
  };
}

export function questions(track: Track, attempt: number): QuizQuestion[] {
  const selected = levels.flatMap(level => {
    const bank = track.topics.filter(t => t.level === level);
    return seededShuffle(bank, hashString(level + '-' + attempt)).slice(0, examSize / levels.length);
  });
  return selected.map((t, i) => {
    const broken = i % 2 === 1;
    const question = predict(t, broken ? 0 : 1, broken);
    return { ...question, prompt: t.title + ' · ' + (broken
      ? 'This version contains a mistake. What actually happens?'
      : 'What result does this code produce?') };
  });
}
