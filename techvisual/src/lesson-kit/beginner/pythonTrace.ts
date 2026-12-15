/** A bounded interpreter for the Python statements taught by the starter lessons. */
export type Value = number | string;

export interface TraceFrame {
  line: number;
  memory: [string, Value][];
  output: string[];
  caption: string;
  changed?: string;
  /** Original operands distinguish printing a counter from printing its expected answer. */
  operands?: readonly string[];
  iteration?: number;
}

export interface Trace {
  frames: TraceFrame[];
  output: string[];
  error?: { line: number; message: string };
}

const NAME = /^[a-zA-Z][a-zA-Z0-9_]*$/;
const KEYWORDS = new Set([
  'False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break', 'class',
  'continue', 'def', 'del', 'elif', 'else', 'except', 'finally', 'for', 'from', 'global',
  'if', 'import', 'in', 'is', 'lambda', 'nonlocal', 'not', 'or', 'pass', 'raise', 'return',
  'try', 'while', 'with', 'yield',
]);

function checkName(name: string) {
  if (KEYWORDS.has(name)) throw new Error(`Python reserves “${name}”. Choose a different variable name.`);
  if (name === 'range' || name === 'print') throw new Error(`Keep “${name}” available as a function in this workspace.`);
}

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

function parseExpression(source: string): string[] {
  const match = /^("[^"\\]*"|'[^'\\]*'|[a-zA-Z][a-zA-Z0-9_]*|-?\d+)\s*(?:\+\s*("[^"\\]*"|'[^'\\]*'|[a-zA-Z][a-zA-Z0-9_]*|-?\d+))?$/.exec(source.trim());
  if (!match) throw new Error('This workspace understands a value or two values joined with +.');
  const operands = match.slice(1).filter(Boolean);
  for (const token of operands) {
    if (NAME.test(token)) checkName(token);
    if (/^-?0[0-9]*[1-9]/.test(token)) throw new Error('Remove leading zeros from the whole number.');
  }
  return operands;
}

function evaluate(operands: string[], values: ReadonlyMap<string, Value>): Value {
  const left = atom(operands[0]!, values);
  if (operands[1] === undefined) return left;
  const right = atom(operands[1], values);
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
  const record = (caption: string, info: Pick<TraceFrame, 'changed' | 'operands' | 'iteration'> = {}) => {
    if (frames.length >= MAX_STEPS) throw new Error('The workspace reached its step limit. Try a smaller loop.');
    frames.push({ line, caption, memory: [...memory], output: [...output], ...info });
  };
  // Check loop bodies even when range(0) prevents their execution.
  const parseStatement = (text: string) => {
    const assign = /^([a-zA-Z][a-zA-Z0-9_]*)\s*=\s*(.+)$/.exec(text);
    const print = /^print\((.+)\)$/.exec(text);
    const name = assign?.[1];
    if (name) checkName(name);
    const source = assign?.[2] ?? print?.[1];
    if (!source) throw new Error('Use an assignment such as total = 2 or print(total). Nested loops are outside this workspace.');
    const operands = parseExpression(source);
    return () => {
      const value = evaluate(operands, memory);
      if (name) {
        memory.set(name, value);
        record(`${name} now refers to ${JSON.stringify(value)}.`, { changed: name, operands });
      } else {
        output.push(String(value));
        record(`print showed ${JSON.stringify(value)} in the output.`, { operands });
      }
    };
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
        parseStatement(text.trimEnd())();
        continue;
      }
      checkName(loop[1]!);
      const limit = evaluate(parseExpression(loop[2]!), memory);
      if (typeof limit !== 'number' || limit > 20) throw new Error('Use a whole number of at most 20 in range.');
      let end = i + 1;
      while (end < lines.length && (ignore(lines[end]!) || /^ {4}\S/.test(lines[end]!))) end++;
      const body = [];
      for (let j = i + 1; j < end; j++) {
        if (ignore(lines[j]!)) continue;
        line = j + 1;
        body.push({ line, run: parseStatement(lines[j]!.slice(4).trimEnd()) });
      }
      if (!body.length) throw new Error('Add a loop body below, indented with four spaces.');
      line = i + 1;
      if (limit <= 0) record('The range is empty. Python skips the loop body.');
      for (let n = 0; n < limit; n++) {
        line = i + 1;
        memory.set(loop[1]!, n);
        record(`Iteration ${n + 1}. ${loop[1]} is ${n}.`, { changed: loop[1], iteration: n });
        for (const action of body) {
          line = action.line;
          action.run();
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
