import { createRng } from '../../engine/random';

/**
 * A toy next-token predictor. The scores (logits) are made up but shaped like
 * a real model's: one clear favourite, a few plausible options and a long
 * tail of odd ones. Temperature divides the logits before softmax.
 */

export const PROMPT = 'The sky is';

export interface Candidate {
  token: string;
  logit: number;
}

export const CANDIDATES: readonly Candidate[] = [
  { token: 'blue', logit: 4.0 },
  { token: 'clear', logit: 2.8 },
  { token: 'dark', logit: 2.3 },
  { token: 'grey', logit: 1.9 },
  { token: 'falling', logit: 0.4 },
  { token: 'purple', logit: 0 },
  { token: 'made', logit: -0.6 },
  { token: 'pizza', logit: -1.6 },
];

export const MAX_TEMPERATURE = 2;
export const SAMPLE_COUNT = 10;

/** Probability of each candidate at a temperature. 0 means greedy: all on the top token. */
export function probabilities(temperature: number, candidates: readonly Candidate[] = CANDIDATES): number[] {
  if (temperature <= 0) {
    const best = candidates.reduce((bi, c, i) => (c.logit > candidates[bi]!.logit ? i : bi), 0);
    return candidates.map((_, i) => (i === best ? 1 : 0));
  }
  const scaled = candidates.map((c) => c.logit / temperature);
  const max = Math.max(...scaled);
  const exps = scaled.map((s) => Math.exp(s - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

/** Pick an index with the given probabilities, using a number in [0, 1). */
export function pick(probs: readonly number[], r: number): number {
  let acc = 0;
  for (let i = 0; i < probs.length; i++) {
    acc += probs[i]!;
    if (r < acc) return i;
  }
  return probs.length - 1;
}

/** Ask the "model" for the next word `count` times. Same seed, same answers. */
export function sampleReplies(temperature: number, seed: number, count = SAMPLE_COUNT): string[] {
  const probs = probabilities(temperature);
  const rng = createRng(seed);
  return Array.from({ length: count }, () => CANDIDATES[pick(probs, rng())]!.token);
}

export type TemperatureStatus = 'greedy' | 'focused' | 'creative' | 'chaotic';

export function temperatureStatus(temperature: number): TemperatureStatus {
  if (temperature <= 0) return 'greedy';
  if (temperature <= 0.7) return 'focused';
  if (temperature <= 1.2) return 'creative';
  return 'chaotic';
}

/* ---------- Break it: the context window ---------- */

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

/** In this simulation one word is one token. Real tokenizers split words into pieces (about 3 tokens per 4 words in English). */
export const countTokens = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

export const NAME = 'Asha';
export const INTRO: readonly Message[] = [
  { id: 'u0', role: 'user', text: 'Hi, my name is Asha and I live in Hyderabad.' },
  { id: 'a0', role: 'assistant', text: 'Nice to meet you! How can I help?' },
];

export const FILLERS: readonly (readonly [string, string])[] = [
  ['Can you suggest a quick breakfast?', 'Try poha or upma, both take ten minutes.'],
  ['What is a good evening walk length?', 'Thirty to forty minutes is a healthy target.'],
  ['Recommend a book about habits.', 'Atomic Habits by James Clear is popular.'],
  ['How do I water a cactus?', 'Water it every two weeks and let soil dry.'],
  ['Give me a short motivational line.', 'Small steps every day add up to big change.'],
  ['What should I cook for dinner?', 'A simple dal with rice is quick and filling.'],
];

export const QUESTION = 'What is my name?';
export const SUMMARY = 'Earlier: the user is Asha from Hyderabad.';
export const WINDOWS = { small: 32, large: 128 } as const;
export type WindowSize = keyof typeof WINDOWS;

export type ContextEventType = 'sent' | 'dropped' | 'summarised' | 'remembered' | 'forgot' | 'full';

export interface ContextEvent {
  n: number;
  type: ContextEventType;
  count?: number;
  tokens?: number;
}

export interface ContextState {
  messages: Message[];
  fillersUsed: number;
  window: WindowSize;
  summarise: boolean;
  events: ContextEvent[];
  n: number;
}

export function createContextState(window: WindowSize = 'small', summarise = false): ContextState {
  return { messages: [...INTRO], fillersUsed: 0, window, summarise, events: [], n: 0 };
}

export interface ContextView {
  /** Messages the model can still see, oldest first. */
  visible: Message[];
  /** Messages that no longer fit, oldest first. */
  dropped: Message[];
  /** The summary line kept in place of dropped messages, if any. */
  summary: string | null;
  used: number;
  limit: number;
}

/**
 * What the model sees: the newest messages that fit in the window, leaving
 * room for the next question. With summarising on, dropped messages that
 * mention the user are replaced by one short summary line.
 */
export function contextView(s: ContextState): ContextView {
  const limit = WINDOWS[s.window];
  const reserve = countTokens(QUESTION);
  const fits = (msgs: Message[], extra: number) => msgs.reduce((t, m) => t + countTokens(m.text), extra) + reserve <= limit;

  const take = (extra: number) => {
    const visible: Message[] = [];
    for (let i = s.messages.length - 1; i >= 0; i--) {
      const next = [s.messages[i]!, ...visible];
      if (!fits(next, extra)) break;
      visible.unshift(s.messages[i]!);
    }
    return visible;
  };

  let visible = take(0);
  let dropped = s.messages.slice(0, s.messages.length - visible.length);
  let summary: string | null = null;
  if (s.summarise && dropped.some((m) => m.text.includes(NAME))) {
    summary = SUMMARY;
    visible = take(countTokens(SUMMARY));
    dropped = s.messages.slice(0, s.messages.length - visible.length);
  }
  const used = visible.reduce((t, m) => t + countTokens(m.text), summary ? countTokens(summary) : 0);
  return { visible, dropped, summary, used, limit };
}

export const MAX_CONTEXT_EVENTS = 64;
const push = (s: ContextState, e: Omit<ContextEvent, 'n'>): ContextState => ({ ...s, n: s.n + 1, events: [...s.events, { ...e, n: s.n + 1 }].slice(-MAX_CONTEXT_EVENTS) });

export function sendMessage(s: ContextState): ContextState {
  if (s.fillersUsed >= FILLERS.length) return push(s, { type: 'full' });
  const [q, a] = FILLERS[s.fillersUsed]!;
  const before = contextView(s);
  let next: ContextState = {
    ...s,
    fillersUsed: s.fillersUsed + 1,
    messages: [...s.messages, { id: `u${s.fillersUsed + 1}`, role: 'user', text: q }, { id: `a${s.fillersUsed + 1}`, role: 'assistant', text: a }],
  };
  next = push(next, { type: 'sent', tokens: countTokens(q) + countTokens(a) });
  const after = contextView(next);
  const newlyDropped = after.dropped.length - before.dropped.length;
  if (newlyDropped > 0) next = push(next, { type: 'dropped', count: newlyDropped });
  if (after.summary && !before.summary) next = push(next, { type: 'summarised' });
  return next;
}

/** Can the model answer "What is my name?" from what it still sees? */
export function remembersName(s: ContextState): boolean {
  const v = contextView(s);
  return (v.summary?.includes(NAME) ?? false) || v.visible.some((m) => m.text.includes(NAME));
}

export function askName(s: ContextState): ContextState {
  return push(s, { type: remembersName(s) ? 'remembered' : 'forgot' });
}

export const setWindow = (s: ContextState, window: WindowSize): ContextState => ({ ...s, window });
export const setSummarise = (s: ContextState, summarise: boolean): ContextState => ({ ...s, summarise });
