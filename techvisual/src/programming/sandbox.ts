import type { LanguageId, Trace } from './types';

/**
 * A small interpreter, never a bridge to the host language. Expressions can
 * only read numbers or text from the current run's private map. Parse every
 * branch before stepping, including the bodies of loops with zero turns.
 */
export const examples: Record<LanguageId, string> = {
  python: `orders = 3
total = 0
while orders > 0:
    total = total + 12
    orders = orders - 1
print("Order total")
print(total)`,
  javascript: `const subtotal = 48;
let shipping = 5;
if (subtotal >= 50) {
  shipping = 0;
}
console.log("Total with shipping");
console.log(subtotal + shipping);`,
  typescript: `let stock: number = 12;
const reserved: number = 8;
stock = stock - reserved;
let message: string = "Ready";
if (stock < 5) {
  message = "Reorder";
}
console.log(message);
console.log(stock);`,
  java: `int passed = 9;
int total = 10;
String status = "Review";
if (passed == total) {
  status = "Release";
}
System.out.println(status);
System.out.println("Failed: " + (total - passed));`,
  rust: `let mut waiting = 3;
let mut minutes = 0;
while waiting > 0 {
    minutes = minutes + 5;
    waiting = waiting - 1;
}
println!("Minutes: {}", minutes);`,
};

const shared = 'One statement per line. Use small whole numbers, quoted text, =, +, -, *, %, parentheses and number comparisons. Use one level of if, else or while. Max 2,400 characters, 60 lines and 160 steps.';
const braces = 'Open blocks with { on the condition line. Use } else { for the other branch. End with } on its own line. Declare variables outside blocks. This practice interpreter checks syntax throughout but checks names and types only on executed paths. Use the full compiler or runtime for complete diagnostics.';
export const syntax: Record<LanguageId, string> = {
  python: `${shared} Try x = 3, then print(x). Count Unicode code points with len("hi"). Use // for floor division and == for equality. End conditions with : and indent each line in the block equally with spaces.`,
  javascript: `${shared} Try let x = 3; then console.log(x); on the next line. Use const for a fixed value. Count UTF-16 units with "hi".length. Use if (x === 3) for equality. ${braces}`,
  typescript: `${shared} Try let x: number = 3; then console.log(x); on the next line. Use string for text. Count UTF-16 units with "hi".length. Use if (x === 3) for equality. ${braces}`,
  java: `${shared} Write the body of main. Try int x = 3; then System.out.println(x); on the next line. Use String for text. Count UTF-16 units with "hi".length(). Use if (x == 3) for equality. ${braces}`,
  rust: `${shared} Write the body of main. Try let mut x = 3; then println!("{}", x); on the next line. Count UTF-8 bytes with "hi".len(). Use double quotes for text and if x == 3 for equality. ${braces}`,
};

type Value = string | number;
interface Binding { value: Value; mutable: boolean }
type Memory = Map<string, Binding>;
type Expression = (memory: Memory) => Value;
type Simple = { line: number; read: Expression } & (
  | { kind: 'print' }
  | { kind: 'write'; name: string; declare: boolean; mutable: boolean; type?: 'string' | 'number' }
);
interface Branch {
  line: number;
  kind: 'if' | 'while';
  test: (memory: Memory) => boolean;
  yes: Simple[];
  no: Simple[];
}
const STEP_LIMIT = 160;
const NAME = /^[A-Za-z_]\w*$/;
const webKeywords = 'await break case catch class const continue debugger default delete do else enum export extends false '
  + 'finally for function if implements import in instanceof interface let new null package private protected public return '
  + 'static super switch this throw true try typeof var void while with yield arguments eval undefined console';
const reserved: Record<LanguageId, Set<string>> = {
  javascript: new Set(webKeywords.split(' ')),
  typescript: new Set(webKeywords.split(' ')),
  java: new Set(('abstract assert boolean break byte case catch char class const continue default do double else enum extends '
    + 'final finally float for goto if implements import instanceof int interface long native new package private protected '
    + 'public return short static strictfp super switch synchronized this throw throws transient try void volatile while '
    + 'true false null _ System String').split(' ')),
  python: new Set(('False None True and as assert async await break class continue def del elif else except finally for from '
    + 'global if import in is lambda nonlocal not or pass raise return try while with yield print len').split(' ')),
  rust: new Set(('_ as async await break const continue crate dyn else enum extern false fn for if impl in let loop match mod '
    + 'move mut pub ref return self Self static struct super trait true type unsafe use where while abstract become box '
    + 'do final gen macro override priv try typeof unsized virtual yield').split(' ')),
};

function checkName(lang: LanguageId, name: string) {
  if (reserved[lang].has(name) || ['constructor', '__proto__', 'prototype'].includes(name)) {
    stop(`“${name}” is reserved in this practice area. Choose a different variable name like total or stock.`);
  }
  if (!NAME.test(name) || name.length > 32) stop('Choose a short variable name like total or stock.');
}

function stop(message: string): never { throw new Error(message); }

function bounded(value: Value): Value {
  if (typeof value === 'string') {
    if (value.length > 256) stop('Keep each piece of text at most 256 characters long.');
  } else if (!Number.isSafeInteger(value) || Math.abs(value) > 1_000_000) {
    stop('Use whole numbers between -1,000,000 and 1,000,000, including intermediate results.');
  }
  return value;
}

function combine(lang: LanguageId, op: string, a: Value, b: Value): Value {
  if (typeof a === 'string' || typeof b === 'string') {
    if (op === '+' && lang !== 'rust' && (lang !== 'python' || typeof a === typeof b)) return bounded(String(a) + b);
    stop('Use numbers for arithmetic. Print text separately or join two strings with + in supported languages.');
  }
  switch (op) {
    case '+': return bounded(a + b);
    case '-': return bounded(a - b);
    case '*': return bounded(a * b);
  }
  if (b === 0) stop('Division by zero is undefined here. Check the value after the operator.');
  if (op === '%') return lang === 'python' ? a - Math.floor(a / b) * b : a % b;
  if (op === '//') return Math.floor(a / b);
  return bounded(lang === 'java' || lang === 'rust' ? Math.trunc(a / b) : a / b);
}

function countText(lang: LanguageId, read: Expression): Expression {
  return memory => {
    const value = read(memory);
    if (typeof value !== 'string') stop('Try measuring quoted text. This exercise only counts the length of strings.');
    if (lang === 'python') return [...value].length;
    if (lang === 'rust') return new TextEncoder().encode(value).length;
    return value.length;
  };
}

function tokenize(line: string, lang: LanguageId): string[] {
  const tokens: string[] = [];
  // A quoted token consumes its own comment markers. Everything outside the
  // grammar survives as a token and must be rejected, never silently stripped.
  const pattern = /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[A-Za-z_]\w*|\d+|===|!==|[=!<>]=|\/\/|--|\+\+|\S/gu;
  for (const [token] of line.matchAll(pattern)) {
    if (token === (lang === 'python' ? '#' : '//')) break;
    if (token === '"' || token === "'") stop('Close both ends of the text with matching quotes.');
    if (tokens.length === 80) stop('Split this long instruction into smaller lines.');
    tokens.push(token);
  }
  return tokens;
}

function text(token: string, lang: LanguageId): string {
  if (token.startsWith("'") && (lang === 'java' || lang === 'rust')) stop('Use double quotes for text in this language.');
  if (/\\[^"'\\nt]/.test(token.replaceAll('\\\\', ''))) stop('Only escaped quotes, backslashes, newlines and tabs are supported.');
  return token.slice(1, -1).replace(/\\(.)/g, (_, c: string) => c === 'n' ? '\n' : c === 't' ? '\t' : c);
}

class Instruction {
  private index = 0;
  private readonly web: boolean;
  constructor(private tokens: string[], private lang: LanguageId, private line: number) {
    this.web = lang === 'javascript' || lang === 'typescript';
  }
  peek() { return this.tokens[this.index] ?? ''; }
  private eat(token: string) {
    if (this.peek() !== token) return false;
    this.index++;
    return true;
  }
  private expect(token: string) {
    if (!this.eat(token)) stop(`Expected “${token}” here. Check the example syntax.`);
  }
  private end() {
    if (this.peek()) stop(`Unexpected “${this.peek()}”. Use one supported instruction per line.`);
  }
  private atom(): Expression {
    if (this.eat('-')) {
      const read = this.atom();
      return memory => {
        const value = read(memory);
        return typeof value === 'number' ? -value : stop('A minus sign needs a number.');
      };
    }
    if (this.lang === 'python' && this.eat('len')) {
      this.expect('(');
      const value = this.expression();
      this.expect(')');
      return countText(this.lang, value);
    }
    const value = this.primary();
    if (this.lang === 'python' || !this.eat('.')) return value;
    this.expect(this.lang === 'rust' ? 'len' : 'length');
    if (!this.web) {
      this.expect('(');
      this.expect(')');
    }
    return countText(this.lang, value);
  }
  private primary(): Expression {
    if (this.eat('(')) {
      const read = this.expression();
      this.expect(')');
      return read;
    }
    const token = this.peek();
    this.index++;
    if (/^\d+$/.test(token)) {
      if (/^0\d/.test(token)) stop('Write a whole number without leading zeros.');
      const value = bounded(Number(token));
      return () => value;
    }
    if (/^["']/.test(token)) {
      const value = bounded(text(token, this.lang));
      return () => value;
    }
    if (!NAME.test(token)) stop('Expected a number, quoted text or a variable name.');
    checkName(this.lang, token);
    return memory => memory.get(token)?.value ?? stop(`“${token}” has no value yet. Assign it a value above this line.`);
  }
  private expression(min = 1): Expression {
    let read = this.atom();
    for (;;) {
      const op = this.peek();
      const priority = op === '+' || op === '-' ? 1 : ['*', '/', '//', '%'].includes(op) ? 2 : 0;
      if (priority < min) return read;
      if (op === '/' && this.lang === 'python') stop('Use // for whole-number division in this Python practice area.');
      this.index++;
      const left = read;
      const right = this.expression(priority + 1);
      read = memory => combine(this.lang, op, left(memory), right(memory));
    }
  }
  private message(): Expression {
    if (this.lang !== 'rust') return this.expression();
    const format = this.peek();
    if (!format.startsWith('"')) stop('Use println!("{}", value) to print a Rust value.');
    this.index++;
    const [start, end, ...more] = text(format, this.lang).split('{}');
    if (more.length || /[{}]/.test((start ?? '') + (end ?? ''))) stop('Use just one {} placeholder or plain text in println!.');
    if (end === undefined) return () => bounded(start!);
    this.expect(',');
    const value = this.expression();
    return memory => bounded(start! + value(memory) + end);
  }
  private operation(): Simple {
    const line = this.line;
    const print = this.web ? ['console', '.', 'log'] : this.lang === 'python' ? ['print']
      : this.lang === 'rust' ? ['println', '!'] : ['System', '.', 'out', '.', 'println'];
    if (print.every((token, i) => this.tokens[i] === token)) {
      this.index = print.length;
      this.expect('(');
      const read = this.message();
      this.expect(')');
      return { line, kind: 'print', read };
    }
    let declare = false;
    let mutable = true;
    let type: 'string' | 'number' | undefined;
    if (this.web && (this.eat('let') || this.eat('const'))) {
      declare = true;
      mutable = this.tokens[0] === 'let';
    } else if (this.lang === 'rust' && this.eat('let')) {
      declare = true;
      mutable = this.eat('mut');
    } else if (this.lang === 'java' && (this.eat('int') || this.eat('String'))) {
      declare = true;
      type = this.tokens[0] === 'int' ? 'number' : 'string';
    }
    const name = this.peek();
    this.index++;
    checkName(this.lang, name);
    if (declare && this.lang === 'typescript' && this.eat(':')) {
      if (this.eat('number')) type = 'number';
      else if (this.eat('string')) type = 'string';
      else stop('Use number or string as the type in this exercise.');
    }
    this.expect('=');
    return { line, kind: 'write', name, declare, mutable, type, read: this.expression() };
  }
  statement(): Simple {
    const op = this.operation();
    if (this.web) this.eat(';');
    else if (this.lang !== 'python') this.expect(';');
    this.end();
    return op;
  }
  condition(): Branch {
    const kind = this.peek() === 'if' ? 'if' : 'while';
    this.index++;
    const wrapped = this.web || this.lang === 'java';
    if (wrapped) this.expect('(');
    const left = this.expression();
    const op = this.peek();
    if (!['<', '>', '<=', '>=', '==', '!='].includes(op) && !(this.web && ['===', '!=='].includes(op))) {
      stop('Compare two numbers, for example stock > 0.');
    }
    this.index++;
    const right = this.expression();
    if (wrapped) this.expect(')');
    this.expect(this.lang === 'python' ? ':' : '{');
    this.end();
    return {
      line: this.line, kind, yes: [], no: [],
      test: memory => {
        const a = left(memory);
        const b = right(memory);
        if (typeof a !== 'number' || typeof b !== 'number') stop('Only number comparisons are supported here.');
        switch (op) {
          case '<': return a < b;
          case '>': return a > b;
          case '<=': return a <= b;
          case '>=': return a >= b;
          case '!=': case '!==': return a !== b;
          default: return a === b;
        }
      },
    };
  }
}

function parse(lines: string[], lang: LanguageId, location: (line: number) => void): (Simple | Branch)[] {
  const result: (Simple | Branch)[] = [];
  const python = lang === 'python';
  let branch: Branch | undefined;
  let otherwise = false;
  let width = 0;
  function close() {
    if (branch && !(otherwise ? branch.no : branch.yes).length) stop('Add at least one instruction inside the block.');
    branch = undefined;
    otherwise = false;
    width = 0;
  }
  for (const [i, source] of lines.entries()) {
    const line = i + 1;
    location(line);
    const tokens = tokenize(source, lang);
    if (!tokens.length) continue;
    const indent = python ? source.length - source.trimStart().length : 0;
    if (indent && /[^ ]/.test(source.slice(0, indent))) {
      stop('Use spaces for indentation.');
    }
    const structure = tokens.join(' ');
    if (indent === 0 && structure === (python ? 'else :' : '} else {')) {
      if (branch?.kind !== 'if' || otherwise || !branch.yes.length) stop('Place else after a non-empty if block.');
      otherwise = true;
      width = 0;
      continue;
    }
    if (!python && structure === '}') {
      if (!branch) stop('This } has no matching if or while.');
      close();
      continue;
    }
    if (python && !indent) close();
    if (indent && (!branch || (width && indent !== width))) stop('Indent lines evenly inside an if or while block.');
    width = indent;
    const instruction = new Instruction(tokens, lang, line);
    if (['while', 'if'].includes(instruction.peek())) {
      if (branch) stop('Only one level of blocks is supported. Move this condition outside the first block.');
      branch = instruction.condition();
      result.push(branch);
      continue;
    }
    const op = instruction.statement();
    if (branch) {
      if (op.kind === 'write' && op.declare) stop('Declare the variable above the block, then update its value inside.');
      (otherwise ? branch.no : branch.yes).push(op);
    } else result.push(op);
  }
  if (branch && !python) stop('Close the block with } on its own line.');
  close();
  if (!result.length) stop('Type an instruction or load the example to get started.');
  return result;
}

export type PracticeTrace = Trace & { printCount: number; loopIterations: number };

export function execute(language: LanguageId, code: string): PracticeTrace {
  const tooLong = code.length > 2400;
  const lines = tooLong ? [''] : code.replace(/\r\n?/g, '\n').split('\n');
  const frames: Trace['frames'] = [];
  const memory: Memory = new Map();
  let line = 1;
  let output = '';
  let printCount = 0;
  let loopIterations = 0;
  const record = (note: string, error?: string) => {
    frames.push({ line, vars: Object.fromEntries([...memory].map(([name, item]) => [name, item.value])), note, output, ...(error ? { error } : {}) });
  };
  const at = (n: number) => {
    line = n;
    if (frames.length >= STEP_LIMIT - 1) stop('Step limit reached. Make sure the loop changes the value in its condition.');
  };
  function run(op: Simple) {
    at(op.line);
    const value = op.read(memory);
    if (op.kind === 'print') {
      const next = (printCount ? output + '\n' : '') + value;
      if (next.length > 2048) stop('Output is full. Print fewer or shorter lines.');
      output = next;
      printCount++;
      record(`Print ${JSON.stringify(value)} on a new line.`);
      return;
    }
    const previous = memory.get(op.name);
    // Rust lets each new 'let' bind a fresh value, possibly of a new type.
    // The expression above still reads the old value before it is shadowed.
    const shadows = op.declare && language === 'rust' && previous !== undefined;
    if (op.declare && previous && !shadows) stop(`“${op.name}” is already declared. To update it, use its name and =.`);
    if (!op.declare && !previous && language !== 'python') stop(`Declare “${op.name}” first, as shown in the example.`);
    if (previous && !shadows && !previous.mutable) stop(language === 'rust' ? 'Use let mut to allow changes.' : 'Use let instead of const to allow changes.');
    const required = op.type ?? (previous && !shadows && language !== 'python' && language !== 'javascript' ? typeof previous.value : undefined);
    if (required && required !== typeof value) stop(`“${op.name}” needs a ${required} value. Check its declaration and the expression on the right.`);
    if (!previous && memory.size >= 20) stop('Use at most 20 variable names in one program.');
    memory.set(op.name, { mutable: op.mutable, value });
    if (shadows) record(`A new binding for ${op.name} now holds ${JSON.stringify(value)} and hides the old one.`);
    else record(previous ? `${op.name} changes from ${JSON.stringify(previous.value)} to ${JSON.stringify(value)}.` : `${op.name} now refers to ${JSON.stringify(value)}.`);
  }
  try {
    if (tooLong || lines.length > 60) stop('Keep your program within 2,400 characters and 60 lines.');
    for (const statement of parse(lines, language, at)) {
      if ('read' in statement) run(statement);
      else {
        for (;;) {
          at(statement.line);
          const match = statement.test(memory);
          if (statement.kind === 'while' && match) loopIterations++;
          record(match ? 'The condition is true. Enter the block.' : statement.no.length
            ? 'The condition is false. Use the else branch.' : 'The condition is false. Skip the block.');
          for (const instruction of match ? statement.yes : statement.no) run(instruction);
          if (!match || statement.kind === 'if') break;
        }
      }
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Check your code and try again.';
    record(message, `Line ${line}: ${message}`);
  }
  return { lines: lines.slice(0, 60), frames, printCount, loopIterations };
}
