import { pythonOutput } from './pythonValues';
import { PythonFloat, stop, type Value } from './sandboxValues';

/** One part of an f-string: plain source text, or an expression and its format. */
export type Part = { text: string } | { source: string; spec: string };

const unsupported = (what: string) =>
  stop(`This practice editor does not support ${what} inside f-string braces yet. Work out the value on the line above, then put its name in the braces.`);

/** Split the source between the quotes. Doubled braces stand for one brace. */
export function splitFormat(source: string): Part[] {
  const parts: Part[] = [];
  let text = '';
  let i = 0;
  while (i < source.length) {
    const char = source[i]!;
    if ((char === '{' || char === '}') && source[i + 1] === char) {
      text += char;
      i += 2;
      continue;
    }
    if (char === '}') stop('SyntaxError: This } has no matching {. To show a brace as text, write it twice, like }}.');
    if (char !== '{') {
      // Keep an escape and the character after it together.
      const size = char === '\\' ? 2 : 1;
      text += source.slice(i, i + size);
      i += size;
      continue;
    }
    parts.push({ text });
    text = '';
    const start = ++i;
    let depth = 0;
    let quote = '';
    for (; i < source.length; i++) {
      const c = source[i]!;
      if (c === '\\') unsupported('a backslash');
      if (quote) { if (c === quote) quote = ''; continue; }
      if (c === '#') unsupported('a # comment');
      if (c === '"' || c === "'") quote = c;
      else if ('([{'.includes(c)) depth++;
      else if (depth && ')]}'.includes(c)) depth--;
      else if (!depth && (c === '}' || c === ':' || (c === '!' && source[i + 1] !== '='))) break;
    }
    const expression = source.slice(start, i);
    if (i >= source.length) {
      stop('Close the f-string braces with }. If the value inside needs quotes, this practice editor needs the other kind there, like f"{ages[\'Kim\']}".');
    }
    if (!expression.trim()) stop('SyntaxError: Put a variable name or a calculation between { and }, like f"Hi {name}".');
    if (source[i] === '!') unsupported(`the ! conversion ${source.slice(i, i + 2)}`);
    if (/[^=!<>]=\s*$/.test(expression)) unsupported('the = shortcut that also prints the expression');
    let spec = '';
    if (source[i] === ':') {
      const end = source.indexOf('}', i);
      if (end === -1) stop('SyntaxError: Close the f-string braces with }.');
      spec = source.slice(i + 1, end);
      if (/[{\\]/.test(spec)) unsupported('braces or a backslash in the format after the colon');
      i = end;
    }
    parts.push({ source: expression, spec });
    i++;
  }
  parts.push({ text });
  return parts;
}

const pattern = /^(?:(.)?([<>=^]))?([+\- ])?(0)?(\d+)?([,_])?(?:\.(\d+))?([A-Za-z%])?$/su;

/** Python's format(value, spec) for the whole numbers and text used here. */
export function formatValue(value: Value, spec: string): string {
  if (!spec) return String(pythonOutput(value));
  if (value instanceof PythonFloat) stop('This editor cannot format a decimal result with a colon yet. Remove the format after the name to show the value.');
  if (value === null || typeof value === 'object') {
    stop(`TypeError: A format like :${spec} works on one number or one piece of text. Check the value in the braces.`);
  }
  const match = pattern.exec(spec);
  const unknown = () => stop(`This practice editor does not support the format “:${spec}” yet. Try :03d, :>5, :, or :.2f.`);
  if (!match) unknown();
  const [, fill, align, sign, zero, digits, group, decimals, type = ''] = match!;
  // After an explicit fill character, a leading 0 only belongs to the width.
  const padZero = zero !== undefined && fill === undefined;
  const width = Number(digits ?? 0);
  const places = decimals === undefined ? undefined : Number(decimals);
  if (width > 256 || (places ?? 0) > 20) stop('Keep the width in an f-string to 256 and the decimal places to 20.');
  const fillWith = fill ?? (padZero ? '0' : ' ');

  let body: string;
  let prefix = '';
  let side = align;
  if (typeof value === 'string') {
    if ('dfF'.includes(type) && type) {
      stop(`ValueError: The format code ${type} needs a number, but this value is text. If the text contains a whole number, convert it with int() first.`);
    }
    if (type && type !== 's') unknown();
    if (sign || group || align === '=') stop(`ValueError: The format “:${spec}” only works on numbers, but this value is text.`);
    body = places === undefined ? value : [...value].slice(0, places).join('');
    side ??= '<';
  } else {
    if (type === 's') stop('ValueError: The format code s needs text, but this value is a number. Use d for a whole number.');
    if (type && !'dfF'.includes(type)) unknown();
    const fixed = type === 'f' || type === 'F';
    if (places !== undefined && !fixed) stop('ValueError: Whole numbers have no decimal places to show here. Add f at the end, like :.2f.');
    const number = Number(value);
    const [whole, fraction] = Math.abs(number).toFixed(fixed ? places ?? 6 : 0).split('.');
    body = (group ? whole!.replace(/\B(?=(\d{3})+$)/g, group) : whole!) + (fraction ? '.' + fraction : '');
    prefix = number < 0 ? '-' : sign && sign !== '-' ? sign : '';
    side ??= padZero ? '=' : '>';
    // Python also puts separators into the padding zeros. Say so, never guess.
    if (group && side === '=' && fillWith === '0' && width) unknown();
  }
  const space = Math.max(0, width - [...prefix + body].length);
  const pad = (n: number) => fillWith.repeat(n);
  if (side === '=') return prefix + pad(space) + body;
  if (side === '<') return prefix + body + pad(space);
  if (side === '>') return pad(space) + prefix + body;
  const left = Math.floor(space / 2);
  return pad(left) + prefix + body + pad(space - left);
}
