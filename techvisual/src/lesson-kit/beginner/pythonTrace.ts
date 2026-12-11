/** A bounded interpreter for the Python statements taught by the starter lessons. */
export type Value = number | string;

export interface TraceFrame {
  line: number;
  memory: [string, Value][];
  output: string[];
  caption: string;
  changed?: string;
}

export interface Trace {
  frames: TraceFrame[];
  output: string[];
  error?: { line: number; message: string };
}

const NAME = /^[a-zA-Z][a-zA-Z0-9_]*$/;
const STATEMENTS = /^(?:[a-zA-Z][a-zA-Z0-9_]*\s*=|print\()/;
const MAX_STEPS = 160;
export const MAX_SOURCE = 2800;

function checked(value: Value): Value {
  if (typeof value === 'number' && (!Number.isSafeInteger(value) || Math.abs(value) > 1_000_000)) {
    throw new Error('Keep whole numbers between −1,000,000 and 1,000,000 in this workspace.');
  }
  if (typeof value === 'string' && value.length > 240) throw new Error('Keep text values under 240 characters.');
  return value;
}

function atom(token: string, values: ReadonlyMap<string, Value>): Value {
  if (/^-?\d+$/.test(token)) return checked(Number(token));
  if (/^"[^"\\]*"$/.test(token) || /^'[^'\\]*'$/.test(token)) return checked(token.slice(1, -1));
  if (NAME.test(token)) {
    const value = values.get(token);
    if (value !== undefined) return value;
    throw new Error(`“${token}” has no value yet. Give it a value on a line above this one.`);
  }
  throw new Error('Use a whole number, text in quotes, or the name of an existing variable.');
}

function expression(source: string, values: ReadonlyMap<string, Value>): Value {
  const match = /^("[^"\\]*"|'[^'\\]*'|[a-zA-Z][a-zA-Z0-9_]*|-?\d+)\s*(?:\+\s*("[^"\\]*"|'[^'\\]*'|[a-zA-Z][a-zA-Z0-9_]*|-?\d+))?$/.exec(source.trim());
  if (!match) throw new Error('This workspace understands a value or two values joined with +.');
  const left = atom(match[1]!, values);
  if (match[2] === undefined) return left;
  const right = atom(match[2], values);
  if (typeof left === 'number' && typeof right === 'number') return checked(left + right);
  if (typeof left === 'string' && typeof right === 'string') return checked(left + right);
  throw new Error('Python cannot add text and a number. Remove the quotes if both values should be numbers.');
}

export function tracePython(source: string): Trace {
  const lines = source.split(/\r?\n/);
  const memory = new Map<string, Value>();
  const output: string[] = [];
  const frames: TraceFrame[] = [];
  let line = 1;
  const record = (caption: string, changed?: string) => {
    if (frames.length >= MAX_STEPS) throw new Error('The workspace reached its step limit. Try a smaller loop.');
    frames.push({ line, caption, memory: [...memory], output: [...output], changed });
  };
  const statement = (text: string) => {
    const assign = /^([a-zA-Z][a-zA-Z0-9_]*)\s*=\s*(.+)$/.exec(text);
    const print = /^print\((.+)\)$/.exec(text);
    if (assign) {
      if (['for', 'in', 'range', 'print'].includes(assign[1]!)) throw new Error('Choose a different variable name.');
      const value = expression(assign[2]!, memory);
      memory.set(assign[1]!, value);
      record(`${assign[1]} now holds ${JSON.stringify(value)}.`, assign[1]);
    } else if (print) {
      const value = expression(print[1]!, memory);
      output.push(String(value));
      record(`print showed ${JSON.stringify(value)} in the output.`);
    } else {
      throw new Error('Use a line such as total = 2 or print(total).');
    }
  };
  const ignore = (text: string) => !text.trim() || text.trim().startsWith('#');

  try {
    if (source.length > MAX_SOURCE || lines.length > 32) throw new Error('Use at most 32 short lines in this workspace.');
    for (let i = 0; i < lines.length; i++) {
      line = i + 1;
      const text = lines[i]!;
      if (ignore(text)) continue;
      if (/^\s/.test(text)) throw new Error('Only lines inside a loop need four spaces at the start.');
      const loop = /^for ([a-zA-Z][a-zA-Z0-9_]*) in range\(([^)]+)\):$/.exec(text);
      if (!loop) {
        statement(text.trimEnd());
        continue;
      }
      const limit = expression(loop[2]!, memory);
      if (typeof limit !== 'number' || limit > 20) throw new Error('Use a whole number of at most 20 in range.');
      let end = i + 1;
      while (end < lines.length && (ignore(lines[end]!) || /^ {4}\S/.test(lines[end]!))) end++;
      if (!lines.slice(i + 1, end).some((body) => !ignore(body))) throw new Error('Add a loop body below, indented with four spaces.');
      for (let j = i + 1; j < end; j++) {
        if (ignore(lines[j]!)) continue;
        line = j + 1;
        if (!STATEMENTS.test(lines[j]!.slice(4))) throw new Error('Use an assignment or print inside this loop. Nested loops are outside this workspace.');
      }
      line = i + 1;
      if (limit <= 0) record('The range is empty. Python skips the loop body.');
      for (let n = 0; n < limit; n++) {
        line = i + 1;
        memory.set(loop[1]!, n);
        record(`Iteration ${n + 1}. ${loop[1]} is ${n}.`, loop[1]);
        for (let j = i + 1; j < end; j++) {
          if (ignore(lines[j]!)) continue;
          line = j + 1;
          statement(lines[j]!.slice(4).trimEnd());
        }
      }
      i = end - 1;
    }
    if (!frames.length) throw new Error('Write one assignment or print line to begin.');
    return { frames, output };
  } catch (problem) {
    return { frames, output, error: { line, message: (problem as Error).message } };
  }
}
