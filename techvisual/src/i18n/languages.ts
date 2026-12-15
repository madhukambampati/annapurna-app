export const LANGUAGES = ['en', 'te'] as const;
export type Lang = (typeof LANGUAGES)[number];
export const DEFAULT_LANG: Lang = 'en';

/**
 * Languages with published lesson content. The optional Telugu home view
 * uses translated interface text and previews. Telugu lesson files remain
 * in the repository but are switched off at the owner’s request
 * (2026-12-05) until it is reviewed. Add 'te' back here to publish it again.
 */
export const PUBLISHED_LANGUAGES: readonly Lang[] = ['en'];

export function isPublishedLang(value: unknown): value is Lang {
  return isLang(value) && PUBLISHED_LANGUAGES.includes(value);
}

/** Native names, shown in the switcher regardless of the active language. */
export const LANGUAGE_NAMES: Record<Lang, string> = {
  en: 'English',
  te: 'తెలుగు',
};

/** BCP 47 tags for <html lang> and date formatting. */
export const LANGUAGE_TAGS: Record<Lang, string> = {
  en: 'en',
  te: 'te',
};

export function isLang(value: unknown): value is Lang {
  return typeof value === 'string' && (LANGUAGES as readonly string[]).includes(value);
}
