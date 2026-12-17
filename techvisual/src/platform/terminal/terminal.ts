/**
 * Simulated terminal engine (pure). It never runs real commands: every line is
 * parsed here and handed to a simulation's command handler, which returns text
 * output computed from the simulation state.
 */

import { commandNames, correction } from './guidance';

export const MAX_LINE_LENGTH = 300;
export const MAX_HISTORY = 100;
export const MAX_OUTPUT_LINES = 400;

export type ParseResult = { ok: true; argv: string[] } | { ok: false; error: string };

/** Split a command line into words, honouring single and double quotes. No variables, globs or pipes. */
export function parseCommandLine(line: string): ParseResult {
  if (line.length > MAX_LINE_LENGTH) return { ok: false, error: `line too long (max ${MAX_LINE_LENGTH} characters)` };
  if (/[\r\n\0\u2028\u2029]/.test(line)) return { ok: false, error: 'Enter one line at a time, without control characters.' };
  const argv: string[] = [];
  let cur = '';
  let inWord = false;
  let quote: '"' | "'" | null = null;
  for (const ch of line) {
    if (quote) {
      if (ch === quote) quote = null;
      else cur += ch;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      inWord = true;
    } else if (/\s/.test(ch)) {
      if (inWord) argv.push(cur);
      cur = '';
      inWord = false;
    } else if (ch === '|' || ch === ';' || ch === '&' || ch === '>' || ch === '<' || ch === '`' || ch === '$') {
      return { ok: false, error: `"${ch}" is not supported in this simulated terminal: run one command at a time` };
    } else {
      cur += ch;
      inWord = true;
    }
  }
  if (quote) return { ok: false, error: 'unterminated quote' };
  if (inWord) argv.push(cur);
  return { ok: true, argv };
}

export interface ParsedArgs {
  positional: string[];
  flags: Record<string, string | true>;
  /** Unsupported or malformed flags (empty when `known` is not passed). */
  unknown: string[];
}

/**
 * Parse flags: --name=value, --name value (for names in `valueFlags`), -x value
 * (for short names in `valueFlags`) and boolean --name / -x.
 */
export function parseArgs(argv: readonly string[], valueFlags: readonly string[] = [], known?: readonly string[]): ParsedArgs {
  const positional: string[] = [];
  const flags: Record<string, string | true> = {};
  const unknown: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    const m = /^--?([A-Za-z][\w-]*)(?:=(.*))?$/.exec(a);
    if (!m) {
      positional.push(a);
      continue;
    }
    let name = m[1]!;
    if (known && !known.includes(name) && !valueFlags.includes(name)) {
      // Only a final short flag may consume the next word, e.g. git commit -am "fix".
      const prefix = [...name.slice(0, -1)];
      const last = name.at(-1)!;
      if (!a.startsWith('--') && prefix.length && prefix.every(flag => known.includes(flag)) &&
          (known.includes(last) || valueFlags.includes(last))) {
        for (const flag of prefix) flags[flag] = true;
        name = last;
      } else {
        unknown.push(a.split('=')[0]!);
      }
    }
    if (known && valueFlags.includes(name) && !(m[2] ?? argv[i + 1])?.trim()) {
      unknown.push(a.split('=')[0]! + ' (missing value)');
      continue;
    }
    if (known?.includes(name) && !valueFlags.includes(name) && m[2] !== undefined) {
      unknown.push(a.split('=')[0]! + ' (switch does not take a value)');
      continue;
    }
    if (m[2] !== undefined) flags[name] = m[2];
    else if (valueFlags.includes(name) && i + 1 < argv.length) flags[name] = argv[++i]!;
    else flags[name] = true;
  }
  return { positional, flags, unknown };
}

/**
 * The error a simulated command prints for flags it does not model, so a
 * learner is not misled into thinking an unsupported flag worked (QA TV-013).
 */
export function unknownFlagLines(cmd: string, unknown: readonly string[], supported: readonly string[]): string[] {
  const list = supported.map((f) => (f.length === 1 ? `-${f}` : `--${f}`)).join(', ');
  const reason = unknown.some(flag => flag.includes(' (')) ? 'invalid flag' : 'unknown flag';
  const hint = unknown.length === 1 ? correction(unknown[0]!.replace(/^-+/, ''), supported.filter(f => f.length > 1), '--') : undefined;
  return [
    [`${cmd}: ${reason} ${unknown.join(', ')}`, hint].filter(Boolean).join(' '),
    `This simulated ${cmd} supports only: ${list || 'no flags'}. Type "help" for the commands.`,
  ];
}

/** Render rows as left-aligned columns separated by three spaces, like kubectl. */
export function table(rows: readonly (readonly string[])[]): string[] {
  const widths: number[] = [];
  for (const r of rows) r.forEach((c, i) => (widths[i] = Math.max(widths[i] ?? 0, c.length)));
  return rows.map((r) => r.map((c, i) => (i === r.length - 1 ? c : c.padEnd(widths[i]! + 3))).join('').trimEnd());
}

export interface TerminalLine {
  kind: 'input' | 'output' | 'error';
  text: string;
}

export interface CommandOutput {
  lines: string[];
  error?: boolean;
}

export type CommandHandler = (argv: string[]) => CommandOutput;

export interface TerminalState {
  lines: TerminalLine[];
  history: string[];
}

export const emptyTerminal = (banner: readonly string[] = []): TerminalState => ({ lines: banner.map((text) => ({ kind: 'output', text })), history: [] });

/**
 * Run one line: parse it, call the handler, append input and output. `clear` empties the screen.
 * With `raw`, the handler receives the whole trimmed line as a single argument instead of shell
 * words (used by the SQL console, where quotes, `;`, `<` and `>` are part of the language).
 */
export function runLine(state: TerminalState, line: string, handler: CommandHandler, prompt = '$', raw = false, suggestions: readonly string[] = []): TerminalState {
  const trimmed = line.trim();
  if (!trimmed) return state;
  // Refuse the whole input. Never dispatch a truncated prefix or keep an oversized history entry.
  if (line.length > MAX_LINE_LENGTH || /[\r\n\0\u2028\u2029]/.test(line)) {
    const text = line.length > MAX_LINE_LENGTH ? `line too long (max ${MAX_LINE_LENGTH} characters)` : 'Enter one line at a time, without control characters.';
    return { ...state, lines: cap([...state.lines, { kind: 'error', text }]) };
  }
  const history = state.history.at(-1) !== trimmed ? [...state.history, trimmed].slice(-MAX_HISTORY) : state.history;
  if (trimmed === 'clear') return { lines: [], history };
  const parsed: ParseResult = raw ? { ok: true, argv: [trimmed] } : parseCommandLine(trimmed);
  const out: CommandOutput = parsed.ok ? safeRun(handler, parsed.argv, suggestions) : { lines: [parsed.error], error: true };
  const kind = out.error ? 'error' : 'output';
  return { history, lines: cap([...state.lines, { kind: 'input', text: `${prompt} ${trimmed}` }, ...out.lines.map((text) => ({ kind, text }) as TerminalLine)]) };
}

function safeRun(handler: CommandHandler, argv: string[], suggestions: readonly string[]): CommandOutput {
  if (argv.some(arg => !arg.trim())) return { lines: ['Empty command or argument. Enter a value between the quotes or remove them.'], error: true };
  try {
    const result = handler(argv);
    if (suggestions.length && result.error && result.lines[0]?.includes('command not found') && !result.lines[0].includes('Did you mean')) {
      const hint = correction(argv[0]!, commandNames(suggestions));
      if (hint) return { ...result, lines: [result.lines[0] + ' ' + hint, ...result.lines.slice(1)] };
    }
    return result;
  } catch {
    return { lines: ['internal simulator error: the command could not be simulated'], error: true };
  }
}

const cap = (lines: TerminalLine[]) => (lines.length > MAX_OUTPUT_LINES ? lines.slice(-MAX_OUTPUT_LINES) : lines);

/** Arrow-key history navigation. `index` is null when not browsing. */
export function historyStep(history: readonly string[], index: number | null, dir: 'up' | 'down'): { index: number | null; value: string } {
  if (history.length === 0) return { index: null, value: '' };
  if (dir === 'up') {
    const i = index === null ? history.length - 1 : Math.max(0, index - 1);
    return { index: i, value: history[i]! };
  }
  if (index === null) return { index: null, value: '' };
  const i = index + 1;
  return i >= history.length ? { index: null, value: '' } : { index: i, value: history[i]! };
}
