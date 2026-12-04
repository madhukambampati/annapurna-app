export const LANGUAGES = ['en', 'te'] as const;
export type Lang = (typeof LANGUAGES)[number];
export const DEFAULT_LANG: Lang = 'en';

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
