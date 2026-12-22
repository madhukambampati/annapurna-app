import { spellingDistance } from '../platform/search/spelling';
import { LANGUAGE_COURSES } from './catalogue';
import { stop } from './sandboxValues';
import type { LanguageId } from './types';

export const printTokens: Record<LanguageId, string[]> = {
  java: ['System', '.', 'out', '.', 'println'],
  javascript: ['console', '.', 'log'],
  typescript: ['console', '.', 'log'],
  rust: ['println', '!'],
  python: ['print'],
};

function languageName(lang: LanguageId) {
  return LANGUAGE_COURSES.find(course => course.id === lang)!.name;
}

function samplePrint(lang: LanguageId, argument: string) {
  return printTokens[lang].join('') + '(' + argument + ')' + (lang === 'python' ? '' : ';');
}

// Only names in scope when this line runs can explain a case mismatch.
// The caller checks for an exact match first. Never change the learner's code.
export function checkVariableCase(lang: LanguageId, names: Iterable<string>, name: string, barePrint = false) {
  const matches = [...names].filter(key => key.toLowerCase() === name.toLowerCase());
  const defined = matches[0];
  if (!defined) return;
  const intro = (lang === 'python' ? 'NameError: ' : '') + languageName(lang) + ' is case-sensitive. ';
  if (matches.length > 1) stop(intro + `${name} has no value. Choose the exact name you meant from ${matches.join(', ')}.`);
  const index = [...defined].findIndex((letter, i) => letter !== name[i]);
  const describe = (letter: string) => (letter === letter.toUpperCase() ? 'capital ' : 'lowercase ') + letter;
  const difference = `You defined ${defined} with a ${describe(defined[index]!)}, but ${name} uses a ${describe(name[index]!)}.`;
  const example = samplePrint(lang, lang === 'rust' ? `"{${defined}}"` : defined);
  const fix = barePrint ? `Try ${example}${lang === 'python' ? '.' : ''}` : `Use ${defined} here.`;
  stop(intro + difference + ' ' + fix);
}

// Only an unambiguous, one-edit neighbour can displace the quoted-text hint.
// Check after exact matches so a learner may still bind true, false or none.
export function checkPythonName(names: Iterable<string>, name: string) {
  const literal = ['True', 'False', 'None'].find(word => word.toLowerCase() === name.toLowerCase());
  if (literal) {
    stop(`NameError: Python writes ${literal} with a capital ${literal[0]}. Try ${literal} instead of ${name}.`);
  }
  if (name.length < 3) return;
  const close = [...names].filter(key => key.length >= 3 && spellingDistance(name, key, 1) === 1);
  if (close.length === 1) stop(`NameError: ${name} has no value yet. Did you mean ${close[0]}?`);
}

type BracedLanguage = Exclude<LanguageId, 'python'>;
const keywords: Record<BracedLanguage, string[]> = {
  java: ['int', 'String'],
  javascript: ['let', 'const', 'function'],
  typescript: ['let', 'const', 'function'],
  rust: ['let', 'fn'],
};

function spellingHint(lang: LanguageId, actual: string, expected: string) {
  if (actual.toLowerCase() === expected.toLowerCase()) {
    return `${languageName(lang)} is case-sensitive. Write ${expected} instead of ${actual}.`;
  }
  return `Did you mean ${expected}? Check the spelling of ${actual}.`;
}

// Match only a call-shaped instruction. Comments and quoted text have already
// been tokenized. A valid method outside the editor is not a spelling error.
function checkPrint(lang: BracedLanguage, tokens: string[]) {
  const open = tokens.indexOf('(');
  if (open < 1 || open > 6) return;
  const actual = tokens.slice(0, open).join('');
  const expected = printTokens[lang].join('');
  if (actual === expected) return;
  const lower = actual.toLowerCase();
  const sample = tokens[open + 1] ?? '';
  const simple = tokens[open + 2] === ')' && (/^"/.test(sample) ||
    (lang !== 'rust' && /^\w/.test(sample)) || ((lang === 'javascript' || lang === 'typescript') && sample.startsWith("'")));
  const example = 'Try ' + samplePrint(lang, simple ? sample : '"Hi"');
  if (actual === 'println' && lang === 'rust') {
    stop('Rust uses ! after println to mark a macro. Put ! before the opening parenthesis. ' + example);
  }
  if (['print', 'print!', 'System.out.print', 'System.out.println', 'console.log', 'println!'].includes(actual)) {
    stop('In this practice editor, use ' + expected + ' to show output on its own line. ' + example);
  }
  if (spellingDistance(lower, expected.toLowerCase(), 1) <= 1) {
    stop(spellingHint(lang, actual, expected) + ' ' + example);
  }
}

// The first input lessons also show standalone programs. A pasted example
// may be valid on a computer even though the editor has no command line.
function checkInputSource(lang: BracedLanguage, tokens: string[]) {
  const contains = (...parts: string[]) =>
    tokens.some((_, i) => parts.every((part, j) => tokens[i + j] === part));
  if (lang === 'java' && (contains('new', 'Scanner', '(') || contains('import', 'java', '.', 'util', '.', 'Scanner'))) {
    stop('This practice editor cannot run Scanner. Give the variable a sample value. Try String name = "Sam";');
  }
  if (lang === 'rust' && (contains('env', ':', ':', 'args', '(') || contains('io', ':', ':', 'stdin', '('))) {
    stop('This practice editor has no command line or keyboard prompt. Try a sample value like let name = "Sam";');
  }
  if ((lang === 'javascript' || lang === 'typescript') && contains('process', '.', 'argv')) {
    stop('This practice editor has no Node.js command line. Instead of reading process.argv, use a sample value like const name = "Sam";');
  }
}

// Restrict keyword hints to places where the keyword can actually occur.
// For example, If = 1 and For.push(1) can refer to ordinary variables.
export function checkStatementSpelling(lang: BracedLanguage, tokens: string[], helper: boolean) {
  const [word, next] = tokens;
  if (!word || !next || ['=', '+=', '-='].includes(next)) return;
  if (word === '}') {
    if (next !== 'else' && next.toLowerCase() === 'else') stop(spellingHint(lang, next, 'else'));
    return;
  }
  checkInputSource(lang, tokens);
  checkPrint(lang, tokens);
  if (next === '.') return;
  const options = [];
  if (next === '(' || tokens.at(-1) === '{') options.push('if', 'while', 'for');
  if (/^\w/.test(next) || (lang === 'java' && next === '[' && tokens[2] === ']')) options.push(...keywords[lang]);
  if (helper && next !== '[') options.push('return');
  const lower = word.toLowerCase();
  const target = options.find(key => lower === key.toLowerCase()) ??
    options.find(key => key.length >= 4 && spellingDistance(lower, key.toLowerCase(), 1) === 1);
  if (target && word !== target) stop(spellingHint(lang, word, target));
  if (lang === 'rust' && word === 'let' && next.toLowerCase() === 'mut' && next !== 'mut' && tokens[2] !== '=') {
    stop(spellingHint(lang, next, 'mut'));
  }
}
