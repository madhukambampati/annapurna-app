import type { Check, Part } from './types';

export const check = (question: string, options: string[], correct: number, reason: string, hints?: string[]): Check => ({ question, options, correct, reason, ...(hints && { hints }) });
export const part = (id: string, kind: Part['kind'], label: string, detail: string, signal?: Part['signal'], tokens?: readonly string[]): Part =>
  ({ id, kind, label, detail, signal, tokens });
