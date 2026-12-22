import type { LanguageId, Trace } from './types';
import { checkStatementSpelling, checkVariableCase, printTokens } from './sandboxHints';
import {
  bounded, checkType, dictionary, display, list, range, readItem, scalar, stop, writeItem,
  type DeclaredType, type Scalar, type ScalarType, type Value,
} from './sandboxValues';

/**
 * A small interpreter, never a bridge to the host language. Expressions can
 * only read variables and small, flat collections in the current run. Parse every
 * branch before stepping, including the bodies of loops with zero turns.
 */
// One statement supported by the local practice interpreter in every language.
export const firstLine: Record<LanguageId, string> = {
  python: 'print("Hello")',
  javascript: 'console.log("Hello");',
  typescript: 'console.log("Hello");',
  java: 'System.out.println("Hello");',
  rust: 'println!("Hello");',
};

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

const shared = 'Use one statement per line and one level of if, else, for or while. Work with whole numbers, quoted text, =, +, -, *, %, +=, -=, parentheses and number comparisons. Store up to 32 individual numbers or strings in a collection. Print one item at a time. Positions start at 0. Keep to 2,400 characters, 60 lines and 160 steps.';
const braces = 'Put { at the end of a block header, } else { between branches and } on its own line at the end. Declare variables outside loops and conditions. Names and types are checked on executed paths only.';
const helpers = 'Define helpers before calling them. Use one or two number parameters, optional local assignments and a final return line. A helper cannot use globals, blocks or other helpers.';
const webArrays = 'Read values[0], add an item with values.push(5) and count items or text units with .length. Loop with for (const n of values) followed by {. Use let for a changing value and === for equality.';
export const syntax: Record<LanguageId, string> = {
  python: `${shared} Use : then indent with spaces. Try values = [2, 4], values.append(5), values.remove(2) and print(values) on separate lines. For a dictionary, try ages = {"Kim": 20} and print(ages["Kim"]). Use for n in values: or for n in range(1, 4):. The stop is excluded. Use len for text or collections, // for floor division and == for equality. Try def twice(x): with an indented return x * 2. ${helpers}`,
  javascript: `${shared} Try const values = [2, 4] and console.log(values[0]). ${webArrays} Start a helper with function twice(x) and return x * 2 inside its block. ${braces} ${helpers}`,
  typescript: `${shared} Try const values: number[] = [2, 4] and console.log(values[0]). Use number or string for each type. ${webArrays} Try function twice(x: number): number with a block that returns x * 2. ${braces} ${helpers}`,
  java: `${shared} Use Java snippets like those in JShell or the Main and main wrappers from the first three modules. Try int[] values = {2, 4}; then System.out.println(values[0]); on another line. Use int or String, == for numbers, .length for arrays and .length() for text. Try for (int n : values) or int twice(int x) followed by a block. In a Java source file, define methods outside main. ${braces} ${helpers}`,
  rust: `${shared} Write the body of main with or without the fn main() wrapper. Try let values = [2, 4]; then println!("{}", values[0]); on another line. Try println!("{total}"); to print a variable named total. Use let mut for changes, == for numbers, double quotes for text and .len() for bytes in text or items in arrays. Try for n in values or for n in 1..=3 followed by a block. Try fn twice(x: i32) -> i32 with an explicit return x * 2; inside. ${braces} ${helpers}`,
};

interface Binding { value: Value; mutable: boolean; type?: DeclaredType }
type Memory = Map<string, Binding>;
type Expression = (memory: Memory) => Value;
type Simple = { line: number; read: Expression } & (
  | { kind: 'print' }
  | { kind: 'write'; name: string; declare: boolean; mutable: boolean; type?: DeclaredType; key?: Expression; update?: string; mutation?: 'append' | 'remove' }
);
interface Branch {
  line: number;
  kind: 'if' | 'while';
  test: (memory: Memory) => boolean;
  yes: Simple[];
  no: Simple[];
}
interface Each {
  kind: 'for';
  line: number;
  name: string;
  values: (memory: Memory) => Scalar[];
  yes: Simple[];
  mutable: boolean;
  type?: ScalarType;
}
interface Helper {
  kind: 'helper';
  line: number;
  name: string;
  params: string[];
  yes: Simple[];
  result?: { line: number; read: Expression };
}
type Block = Branch | Each | Helper;
type Invoke = (helper: Helper, args: Scalar[]) => Scalar;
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
    + 'global if import in is lambda nonlocal not or pass raise return try while with yield print len range').split(' ')),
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

function readVariable(lang: LanguageId, name: string, barePrint = false): Expression {
  return memory => {
    const binding = memory.get(name);
    if (binding) return binding.value;
    checkVariableCase(lang, memory.keys(), name, barePrint);
    if (barePrint) {
      const example = firstLine[lang].replace('Hello', name);
      const kind = lang === 'python' ? 'NameError: ' : '';
      stop(`${kind}Without quotes, ${name} is a variable name. It has no value yet. To print the word itself, put it in quotes. Try ${example}`);
    }
    stop(`“${name}” has no value yet. Assign it a value above this line.`);
  };
}

// Flat lists can hold numbers and text. Keep quotes around text in a list
// so the learner can distinguish 2 from '2' in the printed result.
function pythonListText(items: Scalar[]) {
  return '[' + items.map(item => {
    if (typeof item === 'number') return item;
    const quoted = JSON.stringify(item);
    if (item.includes("'") && !item.includes('"')) return quoted;
    const body = quoted.slice(1, -1).replaceAll('\\"', '"').replaceAll("'", "\\'");
    return "'" + body + "'";
  }).join(', ') + ']';
}

function combine(lang: LanguageId, op: string, a: Scalar, b: Scalar): Scalar {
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

function countItems(lang: LanguageId, read: Expression, javaMethod = false): Expression {
  return memory => {
    const value = read(memory);
    if (value instanceof Map) return value.size;
    if (Array.isArray(value)) {
      if (javaMethod) stop('Use .length without parentheses for a Java array.');
      return value.length;
    }
    if (typeof value !== 'string') stop('Measure the length of text or a collection.');
    if (lang === 'java' && !javaMethod) stop('Use .length() with parentheses for a Java string.');
    if (lang === 'python') return [...value].length;
    if (lang === 'rust') return new TextEncoder().encode(value).length;
    return value.length;
  };
}

function tokenize(line: string, lang: LanguageId): string[] {
  const tokens: string[] = [];
  // A quoted token consumes its own comment markers. Everything outside the
  // grammar survives as a token and must be rejected, never silently stripped.
  const pattern = /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[A-Za-z_]\w*|\d+|\.\.=?|->|===|!==|[+\-=!<>]=|\/\/|--|\+\+|\S/gu;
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
  constructor(
    private tokens: string[], private lang: LanguageId, private line: number,
    private definitions: Map<string, Helper>, private invoke?: Invoke,
  ) {
    this.web = lang === 'javascript' || lang === 'typescript';
  }
  peek() { return this.tokens[this.index] ?? ''; }
  private eat(token: string) {
    if (this.peek() !== token) return false;
    this.index++;
    return true;
  }
  private expect(token: string) {
    if (this.eat(token)) return;
    if (token === ';' && !this.peek()) stop('Missing semicolon. End this instruction with ; in the practice editor.');
    if (this.lang !== 'python') {
      if (token === '{') stop('Start the block with { at the end of this line. Close it with } on its own line.');
      if (token === '(') stop('Missing opening parenthesis. Put ( before the input or condition and ) after it.');
      if (token === ')') stop('Expected a closing parenthesis. Finish the expression with ) before moving on.');
      if (token === ']' && !this.peek()) stop('Close the array or position with a matching ].');
    }
    stop(`Expected “${token}” here. Check the example syntax.`);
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
      return countItems(this.lang, value);
    }
    let value = this.primary();
    if (this.eat('[')) {
      const key = this.expression();
      this.expect(']');
      const collection = value;
      value = memory => readItem(collection(memory), scalar(key(memory)), this.lang);
    }
    if (this.lang === 'python' || !this.eat('.')) return value;
    this.expect(this.lang === 'rust' ? 'len' : 'length');
    const javaMethod = this.lang === 'java' && this.eat('(');
    if (this.lang === 'rust') this.expect('(');
    if (this.lang === 'rust' || javaMethod) this.expect(')');
    return countItems(this.lang, value, javaMethod);
  }
  private argumentsUntil(end: string): Expression[] {
    const args: Expression[] = [];
    if (!this.eat(end)) {
      do { args.push(this.expression()); } while (this.eat(','));
      this.expect(end);
    }
    return args;
  }
  private array(end: string): Expression {
    const items = this.argumentsUntil(end);
    return memory => list(items.map(item => scalar(item(memory))), this.lang);
  }
  private primary(): Expression {
    if (this.lang !== 'java' && this.eat('[')) return this.array(']');
    if (this.lang === 'python' && this.eat('{')) {
      const entries: [string, Expression][] = [];
      if (!this.eat('}')) {
        do {
          const token = this.peek();
          if (!/^["']/.test(token)) stop('Give each dictionary entry a quoted key.');
          this.index++;
          this.expect(':');
          entries.push([text(token, this.lang), this.expression()]);
        } while (this.eat(','));
        this.expect('}');
      }
      return memory => dictionary(entries.map(([key, read]) => [key, scalar(read(memory))]));
    }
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
    if (this.eat('(')) {
      const helper = this.definitions.get(token);
      const invoke = this.invoke;
      if (!helper || !invoke) stop('Only call helpers you defined above, outside other functions.');
      const args = this.argumentsUntil(')');
      if (args.length !== helper.params.length) stop(`Give ${token} exactly ${helper.params.length} input(s).`);
      return memory => invoke(helper, args.map(arg => scalar(arg(memory))));
    }
    return readVariable(this.lang, token);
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
      read = memory => combine(this.lang, op, scalar(left(memory)), scalar(right(memory)));
    }
  }
  private message(): Expression {
    if (this.lang !== 'rust') return this.expression();
    const format = this.peek();
    if (!format.startsWith('"')) stop('Use println!("{}", value) to print a Rust value.');
    this.index++;
    const message = text(format, this.lang);
    const fields = message.split(/\{([A-Za-z_]\w*)\}/);
    if (fields.length > 1) {
      for (const [index, field] of fields.entries()) {
        if (index % 2) checkName(this.lang, field);
        else if (/[{}]/.test(field)) stop('Use named fields such as {total} on their own in the message.');
      }
      return memory => bounded(fields.map((field, i) => {
        if (i % 2 === 0) return field;
        const binding = memory.get(field);
        if (binding) return scalar(binding.value);
        checkVariableCase('rust', memory.keys(), field, true);
        stop(`Give ${field} a value before printing it.`);
      }).join(''));
    }
    const [start, end, ...more] = message.split('{}');
    if (more.length || /[{}]/.test((start ?? '') + (end ?? ''))) stop('Use just one {} placeholder or plain text in println!.');
    if (end === undefined) return () => bounded(start!);
    this.expect(',');
    const value = this.expression();
    return memory => bounded(start! + scalar(value(memory)) + end);
  }
  private operation(): Simple {
    const line = this.line;
    const print = printTokens[this.lang];
    if (print.every((token, i) => this.tokens[i] === token)) {
      this.index = print.length;
      this.expect('(');
      const start = this.index;
      const argument = this.peek();
      const bareName = NAME.test(argument) && this.tokens[start + 1] === ')';
      if (bareName && this.lang === 'rust') {
        checkName(this.lang, argument);
        stop(`println! needs a format string in quotes. To print the word itself, try println!("${argument}"); To print the value of a variable, use println!("{${argument}}");`);
      }
      const read = this.message();
      if (!this.peek() || this.peek() === ';') {
        const quoted = this.index === start + 1 && /^["']/.test(argument);
        const example = quoted ? print.join('') + '(' + argument + ')' + (this.lang === 'python' ? '' : ';') : firstLine[this.lang];
        stop(`Missing closing parenthesis. Add ) after the ${quoted ? 'closing quote' : 'last value'}. Try ${example}`);
      }
      this.expect(')');
      return { line, kind: 'print', read: bareName ? readVariable(this.lang, argument, true) : read };
    }
    let declare = false;
    let mutable = true;
    let type: DeclaredType | undefined;
    if (this.web && (this.eat('let') || this.eat('const'))) {
      declare = true;
      mutable = this.tokens[0] === 'let';
    } else if (this.lang === 'rust' && this.eat('let')) {
      declare = true;
      mutable = this.eat('mut');
    } else if (this.lang === 'java' && (this.eat('int') || this.eat('String'))) {
      declare = true;
      type = this.tokens[0] === 'int' ? 'number' : 'string';
      if (this.eat('[')) { this.expect(']'); type = `${type}[]`; }
    }
    const name = this.peek();
    this.index++;
    checkName(this.lang, name);
    if (declare && this.lang === 'typescript' && this.eat(':')) {
      if (this.eat('number')) type = 'number';
      else if (this.eat('string')) type = 'string';
      else if (['number', 'string'].includes(this.peek().toLowerCase())) {
        stop(`For a simple value, use lowercase ${this.peek().toLowerCase()} in the type after the colon. ${this.peek()} is a different name.`);
      } else stop('Use number, string, number[] or string[] in this exercise.');
      if (this.eat('[')) { this.expect(']'); type = `${type}[]`; }
    }
    if (this.definitions.has(name)) stop('Choose a different name from your helper.');
    if (!declare && (this.web || this.lang === 'python') && this.eat('.')) {
      const remove = this.lang === 'python' && this.eat('remove');
      if (!remove) this.expect(this.web ? 'push' : 'append');
      this.expect('(');
      const read = this.expression();
      this.expect(')');
      return { line, kind: 'write', name, declare, mutable, mutation: remove ? 'remove' : 'append', read };
    }
    const key = !declare && this.eat('[') ? this.expression() : undefined;
    if (key) this.expect(']');
    const update = !declare && (this.eat('+=') || this.eat('-=')) ? this.tokens[this.index - 1]![0] : undefined;
    if (!update) this.expect('=');
    const read = this.lang === 'java' && type?.endsWith('[]') && this.eat('{') ? this.array('}') : this.expression();
    return { line, kind: 'write', name, declare, mutable, type, key, update, read };
  }
  private endStatement() {
    if (this.web) this.eat(';');
    else if (this.lang !== 'python') this.expect(';');
    this.end();
  }
  statement(): Simple {
    const op = this.operation();
    this.endStatement();
    return op;
  }
  returned() {
    this.expect('return');
    const read = this.expression();
    this.endStatement();
    return { line: this.line, read };
  }
  private identifier() {
    const name = this.peek();
    checkName(this.lang, name);
    this.index++;
    if (this.definitions.has(name)) stop('Choose a different name from your helper.');
    return name;
  }
  helper(): Helper {
    this.index++;
    const name = this.identifier();
    this.expect('(');
    const params: string[] = [];
    do {
      if (this.lang === 'java') this.expect('int');
      const parameter = this.identifier();
      if (params.includes(parameter) || name === parameter) stop('Give each input a different name from the other inputs and the helper.');
      params.push(parameter);
      if (this.lang === 'rust' || this.lang === 'typescript') {
        this.expect(':');
        this.expect(this.lang === 'rust' ? 'i32' : 'number');
      }
    } while (this.eat(','));
    if (params.length > 2) stop('Use at most two helper inputs.');
    this.expect(')');
    if (this.lang === 'typescript') {
      this.expect(':');
      this.expect('number');
    } else if (this.lang === 'rust') {
      this.expect('->');
      this.expect('i32');
    }
    this.expect(this.lang === 'python' ? ':' : '{');
    this.end();
    return { line: this.line, kind: 'helper', name, params, yes: [] };
  }
  private loopSource(): Each['values'] {
    if (this.lang === 'python' && this.eat('range')) {
      this.expect('(');
      const args = this.argumentsUntil(')');
      if (args.length < 1 || args.length > 3) stop('Use range(stop), range(start, stop) or range(start, stop, step).');
      return memory => range(args.map(read => scalar(read(memory))));
    }
    const read = this.expression();
    if (this.lang === 'rust' && (this.peek() === '..=' || this.peek() === '..')) {
      const inclusive = this.tokens[this.index++] === '..=';
      const end = this.expression();
      return memory => {
        const start = read(memory);
        const stopAt = end(memory);
        if (typeof start !== 'number' || typeof stopAt !== 'number') stop('Give the range two integer limits.');
        return range([start, stopAt + (inclusive ? 1 : 0)]);
      };
    }
    return memory => {
      const items = read(memory);
      if (!Array.isArray(items)) stop('Loop through a list or array of individual items.');
      return this.lang === 'rust' ? items.slice() : items;
    };
  }
  each(): Each {
    this.expect('for');
    const wrapped = this.web || this.lang === 'java';
    if (wrapped) this.expect('(');
    let mutable = this.lang !== 'rust';
    let type: ScalarType | undefined;
    if (this.web) {
      if (this.eat('const')) mutable = false;
      else this.expect('let');
    } else if (this.lang === 'java') {
      if (this.eat('int')) type = 'number';
      else if (this.eat('String')) type = 'string';
      else stop('Use int or String for the item in a Java array loop.');
    }
    const name = this.identifier();
    this.expect(this.web ? 'of' : this.lang === 'java' ? ':' : 'in');
    const values = this.loopSource();
    if (wrapped) this.expect(')');
    this.expect(this.lang === 'python' ? ':' : '{');
    this.end();
    return { line: this.line, kind: 'for', name, values, mutable, type, yes: [] };
  }
  condition(): Branch {
    const kind = this.peek() === 'if' ? 'if' : 'while';
    this.index++;
    const wrapped = this.web || this.lang === 'java';
    if (wrapped) this.expect('(');
    const left = this.expression();
    const op = this.peek();
    if (op === '=' && this.lang !== 'python') {
      stop(`A single = assigns a value. Compare numbers here with ${this.web ? '===' : '=='} instead.`);
    }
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

// Limit suggestions to a missing, swapped or repeated letter. Arbitrary
// substitutions and insertions would catch names such as point or sprint.
// Leave the Python standard library's pprint alone too.
const printTypos = new Set([
  'rint', 'pint', 'prnt', 'prit', 'prin',
  'rpint', 'pirnt', 'prnit', 'pritn',
  'prrint', 'priint', 'prinnt', 'printt',
]);

// Check only instruction positions. Capitalized words can be legal Python
// names. Tokenization has already separated quoted text and removed comments.
function checkPythonSpelling(tokens: string[], definitions: ReadonlyMap<string, Helper>) {
  for (const [i, word] of tokens.entries()) {
    if (!NAME.test(word) || definitions.has(word)) continue;
    const lower = word.toLowerCase();
    const next = tokens[i + 1];
    if (i === 0 && next === '(' && printTypos.has(lower)) {
      const argument = tokens[2] ?? '';
      const simple = tokens.length === 4 && tokens[3] === ')' && (NAME.test(argument) || /^["'\d]/.test(argument));
      stop(`Did you mean print? Check the spelling of ${word}. Try print(${simple ? argument : '"Hi"'}).`);
    }
    const header = i === 0 && ['if', 'for', 'while', 'def'].includes(lower)
      && !['=', '+=', '-=', '.', '['].includes(next ?? '');
    const call = (lower === 'print' || lower === 'input') && (next === '(' || tokens.length === 1)
      && tokens[i - 1] !== '.' && tokens[i - 1] !== 'def';
    if (!header && !call) continue;
    const correction = word === lower ? '' : `Python is case-sensitive. Use lowercase ${lower} instead of ${word}. `;
    if (lower === 'input') {
      stop(correction + 'In Python, input() waits for you to type. This practice editor has no input prompt. Try a sample value such as name = "Sam".');
    }
    if (correction) {
      const example = lower === 'print' ? 'Try print("Hi") to display Hi.' : 'Keep the colon at the end of the line.';
      stop(correction + example);
    }
  }
}

function parse(lines: string[], lang: LanguageId, location: (line: number) => void, invoke: Invoke) {
  const result: (Simple | Block)[] = [];
  const python = lang === 'python';
  const definitions = new Map<string, Helper>();
  const keyword = python ? 'def' : lang === 'rust' ? 'fn' : lang === 'java' ? '' : 'function';
  // Keep source numbers intact when copying a complete first example. Only
  // recognise these exact headers and braces, never skip an unknown line.
  const nonempty = lines.flatMap((line, i) => line.trim() ? [i] : []);
  const starts = (i: number, expected: string) => lines[nonempty[i]!]?.trim() === expected;
  const wrappedJava = lang === 'java' && starts(0, 'public class Main {');
  const wrappedRust = lang === 'rust' && starts(0, 'fn main() {');
  if (wrappedJava || wrappedRust) {
    const depth = wrappedJava ? 2 : 1;
    if (wrappedJava && !starts(1, 'public static void main(String[] args) {')) {
      stop('Use the main method shown in the first module, or write just its body.');
    }
    for (let i = 1; i <= depth; i++) {
      if (!starts(nonempty.length - i, '}')) stop('Close main and any wrapper with } on its own line.');
    }
    lines = lines.slice();
    for (const i of [...nonempty.slice(0, depth), ...nonempty.slice(-depth)]) lines[i] = '';
  }
  let branch: Block | undefined;
  let otherwise = false;
  let width = 0;
  function close() {
    if (branch?.kind === 'helper') {
      if (!branch.result) stop('End the helper with one return line.');
      definitions.set(branch.name, branch);
    } else if (branch && !(otherwise && branch.kind === 'if' ? branch.no : branch.yes).length) {
      stop('Add at least one instruction inside the block.');
    }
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
      if (!branch) stop('This } has no matching block.');
      close();
      continue;
    }
    if (python && !indent) close();
    if (python) checkPythonSpelling(tokens, definitions);
    else checkStatementSpelling(lang, tokens, branch?.kind === 'helper');
    if (indent && (!branch || (width && indent !== width))) stop('Indent lines evenly inside a block.');
    width = indent;
    // Parsing the entire source first rules out hidden operations, even in a
    // skipped branch. Helpers cannot call other helpers or call themselves.
    const instruction = new Instruction(tokens, lang, line, definitions, branch?.kind === 'helper' ? undefined : invoke);
    const first = instruction.peek();
    const helper = first === keyword || (lang === 'java' && first === 'int' && tokens[2] === '(');
    if (helper && wrappedJava) stop('Methods belong outside main. Use separate snippets for this helper and the code calling it.');
    if (helper || ['while', 'if', 'for'].includes(first)) {
      if (branch) stop('Only one level of blocks is supported. Move this block outside the first one.');
      branch = helper ? instruction.helper() : first === 'for' ? instruction.each() : instruction.condition();
      result.push(branch);
      continue;
    }
    if (branch?.kind === 'helper') {
      if (branch.result) stop('Keep return as the final instruction of the helper.');
      if (first === 'return') branch.result = instruction.returned();
      else {
        const op = instruction.statement();
        if (op.kind !== 'write') stop('Return the result from the helper and print it outside.');
        branch.yes.push(op);
      }
    } else {
      const op = instruction.statement();
      if (branch) {
        if (op.kind === 'write' && op.declare) stop('Declare the variable above the block, then update its value inside.');
        (otherwise && branch.kind === 'if' ? branch.no : branch.yes).push(op);
      } else result.push(op);
    }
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
  let memory: Memory = new Map();
  // With no items to check, an empty array would satisfy both string[] and
  // number[]. Remember its type by identity, including across aliases.
  const arrayTypes = new WeakMap<Scalar[], DeclaredType>();
  let line = 1;
  let output = '';
  let printCount = 0;
  let loopIterations = 0;
  const record = (note: string, error?: string) => {
    frames.push({ line, vars: Object.fromEntries([...memory].map(([name, item]) => [name, display(item.value)])), note, output, ...(error ? { error } : {}) });
  };
  const at = (n: number) => {
    line = n;
    if (frames.length >= STEP_LIMIT - 1) stop('Step limit reached. Make sure the loop changes the value in its condition.');
  };
  function checkSize(name: string) {
    if (!memory.has(name) && memory.size >= 20) stop('Use at most 20 variable names in one program.');
  }
  function run(op: Simple) {
    at(op.line);
    let value = op.read(memory);
    if (op.kind === 'print') {
      const printed = language === 'python' && Array.isArray(value) ? pythonListText(value) : scalar(value);
      const next = (printCount ? output + '\n' : '') + printed;
      if (next.length > 2048) stop('Output is full. Print fewer or shorter lines.');
      output = next;
      printCount++;
      record(`Print ${JSON.stringify(printed)} on a new line.`);
      return;
    }
    const previous = memory.get(op.name);
    if (!previous && !op.declare && language !== 'python') checkVariableCase(language, memory.keys(), op.name);
    if (op.mutation === 'remove') {
      const items = previous?.value;
      if (!Array.isArray(items)) stop('Use remove on a list. For example, cart = ["tea", "milk"].');
      const item = scalar(value);
      const index = items.indexOf(item);
      if (index === -1) stop(`ValueError: ${JSON.stringify(item)} is not in ${op.name}. Check print(${op.name}) before removing an item.`);
      items.splice(index, 1);
      record(`Remove the first ${JSON.stringify(item)} from ${op.name} at position ${index}.`);
      return;
    }
    if (op.mutation === 'append') {
      const items = previous?.value;
      if (!Array.isArray(items)) stop('Create a list or array before adding an item.');
      const item = scalar(value);
      const updated = list([...items, item], language);
      if (previous?.type) checkType(updated, previous.type, op.name);
      items.push(item);
      record(`Add ${JSON.stringify(item)} at position ${items.length - 1} of ${op.name}.`);
      return;
    }
    const key = op.key ? scalar(op.key(memory)) : undefined;
    if (op.update) {
      if (!previous) stop(`“${op.name}” needs a starting value before an update.`);
      const current = key === undefined ? previous.value : readItem(previous.value, key, language);
      value = combine(language, op.update, scalar(current), scalar(value));
    }
    if (key !== undefined) {
      if (!previous) stop(`Create the collection “${op.name}” before updating it.`);
      if (language === 'rust' && !previous.mutable) stop('Use let mut to allow changes.');
      writeItem(previous.value, key, scalar(value), language, previous.type);
      record(`${op.name}[${JSON.stringify(key)}] is now ${JSON.stringify(value)}.`);
      return;
    }
    // Rust lets each new 'let' bind a fresh value, possibly of a new type.
    // The expression above still reads the old value before it is shadowed.
    const shadows = op.declare && language === 'rust' && previous !== undefined;
    if (op.declare && previous && !shadows) stop(`“${op.name}” is already declared. To update it, use its name and =.`);
    if (!op.declare && !previous && language !== 'python') stop(`Declare “${op.name}” first, as shown in the example.`);
    if (previous && !shadows && !previous.mutable) stop(language === 'rust' ? 'Use let mut to allow changes.' : 'Use let instead of const to allow changes.');
    const sourceType = Array.isArray(value) ? arrayTypes.get(value) : undefined;
    let type = op.type ?? (shadows ? undefined : previous?.type) ?? sourceType;
    if (!type && (language === 'rust' || language === 'typescript')) {
      if (Array.isArray(value)) {
        if (!value.length) stop('Give the empty array an explicit type such as number[].');
        type = typeof value[0] === 'number' ? 'number[]' : 'string[]';
      } else type = typeof value === 'number' ? 'number' : 'string';
    }
    if (type) {
      if (sourceType && sourceType !== type) stop(`“${op.name}” needs the same type as the original array, even when it is empty.`);
      checkType(value, type, op.name);
      if (Array.isArray(value) && (language === 'typescript' || language === 'java')) arrayTypes.set(value, type);
    }
    if (language === 'rust' && Array.isArray(value)) {
      if (previous && !shadows && Array.isArray(previous.value) && previous.value.length !== value.length) {
        stop('A Rust array has a fixed length. Keep the same number of items.');
      }
      value = value.slice();
    }
    checkSize(op.name);
    memory.set(op.name, { mutable: previous && !shadows ? previous.mutable : op.mutable, value, type });
    const shown = typeof value === 'object' ? display(value) : JSON.stringify(value);
    if (shadows) record(`A new binding for ${op.name} now holds ${shown} and hides the old one.`);
    else record(previous ? `${op.name} changes from ${JSON.stringify(display(previous.value))} to ${shown}.` : `${op.name} now refers to ${shown}.`);
  }
  function invoke(helper: Helper, args: Scalar[]): Scalar {
    // Arguments have already been evaluated in the calling scope. The new
    // map holds only scalar parameters and the helper's own local variables.
    const caller = memory;
    const resume = line;
    at(helper.line);
    memory = new Map();
    helper.params.forEach((name, index) => {
      const value = args[index]!;
      checkType(value, 'number', name);
      memory.set(name, { value, mutable: language !== 'rust', type: 'number' });
    });
    record(`Call ${helper.name}. The inputs have local names until the helper returns.`);
    for (const op of helper.yes) run(op);
    at(helper.result!.line);
    const value = scalar(helper.result!.read(memory));
    checkType(value, 'number', helper.name);
    record(`Return ${value} to line ${resume} and leave the helper.`);
    at(resume);
    memory = caller;
    return value;
  }
  function each(loop: Each) {
    at(loop.line);
    const values = loop.values(memory);
    if (loop.type && arrayTypes.get(values) !== `${loop.type}[]`) stop('Use the array’s item type for the loop variable.');
    if (language !== 'python' && memory.has(loop.name)) stop('Choose a fresh name for the loop item.');
    for (const value of values) {
      at(loop.line);
      checkSize(loop.name);
      if (loop.type) checkType(value, loop.type, loop.name);
      const type = loop.type ?? ((language === 'rust' || language === 'typescript')
        ? typeof value === 'number' ? 'number' : 'string' : undefined);
      memory.set(loop.name, { value, mutable: loop.mutable, type });
      loopIterations++;
      record(`Use ${JSON.stringify(value)} as ${loop.name} for this turn.`);
      for (const op of loop.yes) run(op);
    }
    at(loop.line);
    if (language !== 'python') memory.delete(loop.name);
    record('There are no more items. Continue after the loop.');
  }
  try {
    if (tooLong || lines.length > 60) stop('Keep your program within 2,400 characters and 60 lines.');
    for (const statement of parse(lines, language, at, invoke)) {
      if ('read' in statement) run(statement);
      else if (statement.kind === 'for') each(statement);
      else if (statement.kind === 'helper') {
        at(statement.line);
        if (memory.has(statement.name)) stop('Give the helper its own unused name.');
        record(`Define ${statement.name}. Its body runs only when called.`);
      } else {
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
