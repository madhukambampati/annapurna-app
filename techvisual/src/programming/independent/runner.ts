
import { storage, STORAGE_KEYS } from '../../lib/storage';
import { taskIds } from '../../platform/progress/pythonBuild';
import { execute } from '../sandbox';
import type { ShopCase } from './shop';

export function checkCode(program: string, input: ShopCase) {
  const trace = execute('python', input.input + '\n' + program);
  const end = trace.frames.at(-1)!;
  const passed = !end.error && end.output === input.expected && trace.printCount === input.expected.split('\n').length;
  return { input, trace, end, passed };
}

export const maxDraft = 2200;
function drafts() {
  const result: Record<string, string> = {};
  const raw = storage.get(STORAGE_KEYS.pythonDrafts);
  if (!raw || raw.length > 240_000) return result;
  try {
    const values: unknown = JSON.parse(raw);
    if (values && typeof values === 'object' && !Array.isArray(values)) {
      for (const id of taskIds) {
        for (const key of [id, id + '-review']) {
          const text = (values as Record<string, unknown>)[key];
          if (typeof text === 'string' && text.length <= maxDraft) result[key] = text;
        }
      }
    }
  } catch {
    // An unreadable draft is isolated from course progress.
  }
  return result;
}

export function loadDraft(key: string) {
  return drafts()[key];
}
export function saveDraft(key: string, code?: string) {
  const all = drafts();
  if (code === undefined) delete all[key];
  else all[key] = code;
  return Object.keys(all).length
    ? storage.set(STORAGE_KEYS.pythonDrafts, JSON.stringify(all))
    : storage.remove(STORAGE_KEYS.pythonDrafts);
}
