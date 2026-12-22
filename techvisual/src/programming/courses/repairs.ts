import type { LanguageId } from '../types';
import type { Topic } from './model';

// This is a matcher for reviewed repairs, never an evaluator. Keep adjacent
// operators, names, numbers and quoted data intact ("a b" differs from "ab").
const token = /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[A-Za-z_$][\w$]*|[0-9]+(?:\.(?!\.)[0-9]*)?(?:[dDfF]|[iu](?:8|16|32|64|128|size))?|===|!==|\.\.\.|\.\.=|::|=>|->|\+\+|--|==|!=|>=|<=|&&|\|\||\?\?|\?\.|\+=|-=|\*\*|\/\/|\.\.|[^\s]/gu;

function tokens(source: string, language: LanguageId) {
  return source.match(token)?.map(part => {
    // Simple single-quoted strings in these languages have the same meaning.
    // Java and Rust use single quotes for a different type.
    if (language !== 'java' && language !== 'rust' && /^'[^'\\"]*'$/.test(part))
      return '"' + part.slice(1, -1) + '"';
    return part;
  }) ?? [];
}

export function acceptsRepair(topic: Topic, language: LanguageId, source: string): boolean {
  if (source.length > 512 || /[\r\n\u2028\u2029]/.test(source)) return false;
  const input = source.trim();
  if (!input || input === topic.repair[0].trim()) return false;
  const approved = [topic.repair[1], ...(topic.alternatives ?? [])];
  if (approved.includes(input)) return true;
  // When editing part of a format string, pattern or identifier, spacing is data.
  if (input.includes('`') || /[\w$]@edit|@edit[\w$]|[:/]@edit[}\w]/.test(topic.code)) return false;
  // A space inside either block-comment delimiter makes it two operators.
  if (topic.id === 'first-comments' && (language === 'rust' || language === 'typescript') &&
      !(input.startsWith('/*') && input.endsWith('*/'))) return false;
  const parts = tokens(input, language);
  return approved.some(fragment => {
    if (fragment.includes('`')) return false;
    const target = tokens(fragment, language);
    return target.length === parts.length && target.every((part, i) => part === parts[i]);
  });
}
