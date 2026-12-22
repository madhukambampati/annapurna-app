import { hashString, seededShuffle, type QuizQuestion } from '../../platform/quiz/quiz';
import { codingTasks, phases } from '../progression';
import type { LanguageCourse, Trace } from '../types';
import { levels, type Topic, type Track } from './model';

export function trackKeys(track: Track) {
  return [
    ...track.topics.flatMap(t => phases.map(phase => phase + '-' + t.id)),
    ...codingTasks.map(id => 'task-' + id),
    ...track.project.checks.map((_, i) => 'project-' + (i + 1)),
    ...(track.projects ?? []).flatMap(p => p.checks.map((_, i) => 'practice-' + p.id + '-' + (i + 1))),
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
      line, vars: { State: state }, note,
      // This workshop deliberately stops before print(). Keep the diagnostic
      // visible without implying the program printed a value.
      ...(i === steps.length - 1 && broken && topic.id === 'error-messages'
        ? { error: result, output: '' }
        : { output: i === steps.length - 1 ? result : '' }),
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

// A wrong choice in the workshop comes from either a different instruction
// or another input. Contrast the exact source lines visible to the learner.
export function predictionContrast(topic: Topic, choice: string) {
  const broken = choice === topic.run(0, true).result;
  const sample = broken ? 0 : topic.samples.findIndex((_, i) => i > 0 && topic.run(i, false).result === choice);
  if (sample < 0) return;
  const current = listing(topic, 0, false);
  const alternative = listing(topic, sample, broken);
  const index = current.findIndex((line, i) => line !== alternative[i]);
  if (index < 0) return;
  return {
    line: index + 1,
    shown: current[index]!.trim(),
    other: alternative[index]!.trim(),
    otherInput: broken ? undefined : topic.samples[sample]![1],
    reason: broken ? topic.repair[2] : topic.run(0, false).steps.find(([line]) => line === index + 1)?.[2],
  };
}

// Keep eight items and the existing topic ID so a saved result remains valid.
// Shuffle the bank once, then rotate through it without starving later topics.
export function questions(track: Track, course: LanguageCourse, attempt: number): QuizQuestion[] {
  const basics = [0, 1].map(offset => {
    const index = (attempt * 2 + offset) % course.steps.length;
    const step = course.steps[index]!;
    const { choices, correct, question, why } = step.prediction;
    return {
      id: 'start-' + (index + 1), prompt: 'Foundations · ' + question,
      context: step.run(step.input.initial, false).lines,
      options: [choices[correct]!, ...choices.filter((_, i) => i !== correct)],
      correct: [0], topic: 'programming', explanation: why,
    };
  });
  const workshops = levels.map((level, i) => {
    const bank = seededShuffle(track.topics.filter(t => t.level === level), hashString(course.id + level));
    const topic = bank[attempt % bank.length]!;
    const broken = (i + attempt) % 2 === 1;
    const q = predict(topic, broken ? 0 : 1, broken);
    return { ...q, prompt: topic.title + ' · ' + (broken
      ? 'This version contains a mistake. What actually happens?'
      : 'What result does this code produce?') };
  });
  return [...basics, ...workshops, ...transferQuestions(attempt)];
}

function transferQuestions(attempt: number): QuizQuestion[] {
  const min = [12, 25, 60][attempt % 3]!;
  const count = [6, 4, 8][attempt % 3]!;
  const scenarios: [string, string[], string][] = [
    ['The first room has ' + (min - 1) + ' seats. A second room opens only if the group will not fit. Which group sizes need the second room?',
      ['At least ' + min, 'More than ' + min, 'Exactly ' + min],
      'Groups of ' + min + ' and ' + (min + 1) + ' both need the second room. A strict greater-than check misses the first group. An equality check misses the second.'],
    ['A library reserves the first ' + count + ' seats in each row. Positions start at zero. Which position is the last reserved seat?',
      [String(count - 1), String(count), String(count + 1)],
      'Position zero counts as the first seat. After ' + count + ' seats the last position is ' + (count - 1) + '.'],
    ['A courier charges 10 per trip plus 3 per package. Which expression calculates the price of one trip with n packages?',
      ['10 + 3 * n', '(10 + 3) * n', '10 * n + 3'],
      'The trip fee appears once. Only the package fee is multiplied by the number of packages. Try two packages to see the difference.'],
    ['A timer should print the remaining minutes down to 1 and print nothing for zero. Which behaviour works for all nonnegative inputs?',
      ['Check for a positive count, print it, subtract one and repeat.', 'Print once before checking the count.', 'Subtract one before printing each positive count.'],
      'An empty timer must skip the first print. Starting at one must print one before the subtraction.'],
  ];
  return [0, 1].map(offset => {
    const [prompt, options, explanation] = scenarios[(attempt * 2 + offset) % scenarios.length]!;
    return { id: 'apply-' + offset, prompt: 'Apply it · ' + prompt, options, explanation, correct: [0], topic: 'programming' };
  });
}
