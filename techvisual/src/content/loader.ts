import type { Lang } from '../i18n/languages';

/**
 * Lazily import a content file. Vite turns each JSON file into its own chunk,
 * so a learner only downloads the lesson and language they open.
 */
const files = import.meta.glob<{ default: unknown }>('../../content/*/en.json');

export function hasContent(id: string, lang: Lang): boolean {
  return `../../content/${id}/${lang}.json` in files;
}

export async function loadContent<T>(id: string, lang: Lang): Promise<T> {
  const load = files[`../../content/${id}/${lang}.json`];
  if (!load) throw new Error(`No content for "${id}" in "${lang}"`);
  const mod = await load();
  return mod.default as T;
}
