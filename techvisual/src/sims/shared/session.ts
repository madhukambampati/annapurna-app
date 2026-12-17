import { storage, type SafeStorage } from '../../lib/storage';
import { MAX_HISTORY, MAX_LINE_LENGTH, MAX_OUTPUT_LINES, type TerminalState } from '../../platform/terminal/terminal';

const MAX_RECORD = 256 * 1024;
const MAX_TRANSCRIPT = 64 * 1024;
const MAX_ROW = 4096;
export const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
export const text = (v: unknown, max = MAX_LINE_LENGTH): v is string =>
  typeof v === 'string' && v.length <= max && !v.includes('\0');
export const count = (v: unknown): v is number => Number.isSafeInteger(v) && Number(v) >= 0;
export const list = (v: unknown, max: number, test: (item: unknown) => boolean): boolean =>
  Array.isArray(v) && v.length <= max && v.every(test);

export function validTerminal(t: unknown): t is TerminalState {
  let remaining = MAX_TRANSCRIPT;
  return record(t) && list(t.history, MAX_HISTORY, v => text(v)) && list(t.lines, MAX_OUTPUT_LINES, line => {
    if (!record(line) || !text(line.text, MAX_ROW) ||
        (line.kind !== 'input' && line.kind !== 'output' && line.kind !== 'error')) return false;
    remaining -= line.text.length;
    return remaining >= 0;
  });
}

export function boundedTerminal(term: TerminalState): TerminalState {
  const history = term.history.filter(s => text(s)).slice(-MAX_HISTORY);
  const lines = [];
  let remaining = MAX_TRANSCRIPT;
  for (let i = term.lines.length - 1; i >= 0 && lines.length < MAX_OUTPUT_LINES; i--) {
    const line = term.lines[i]!;
    if (!text(line.text, MAX_ROW) || line.text.length > remaining) break;
    remaining -= line.text.length;
    lines.push(line);
  }
  return { history, lines: lines.reverse() };
}

/** Restore bounded, inert data. Never replay saved strings or include them in progress backups. */
export function labSession<W>(
  key: string, validate: (value: unknown) => value is W, store: SafeStorage = storage,
  { events = true } = {},
) {
  function valid(world: unknown): world is W {
    return record(world) && validate(world) && (!events || list(world.events, 256, e => text(e, 320)));
  }
  return {
    restore(): { world: W; term: TerminalState } | 'invalid' | undefined {
      const raw = store.get(key);
      if (raw === null) return;
      if (raw.length > MAX_RECORD) return 'invalid';
      try {
        const data: unknown = JSON.parse(raw);
        if (record(data) && data.version === 1 && valid(data.world) && validTerminal(data.term)) {
          return { world: data.world, term: data.term };
        }
      } catch { /* A bad snapshot must not prevent the lab from opening. */ }
      return 'invalid';
    },
    save(world: W, term: TerminalState) {
      try {
        if (!valid(world)) return false;
        const raw = JSON.stringify({ version: 1, world, term: boundedTerminal(term) });
        return raw.length <= MAX_RECORD && store.set(key, raw);
      } catch {
        // An unserializable value must never interrupt the current exercise.
        return false;
      }
    },
    clear: () => store.remove(key),
  };
}
