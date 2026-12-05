import { useMemo, type ReactNode } from 'react';
import { I18nContext, type I18nValue } from './context';
import { interpolate } from './format';
import { UI_MESSAGES } from './messages';
import { LANGUAGE_TAGS, type Lang } from './languages';

export function I18nProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  const value = useMemo<I18nValue>(() => {
    const messages = UI_MESSAGES[lang];
    const fallback = UI_MESSAGES.en;
    const dateFormat = new Intl.DateTimeFormat(LANGUAGE_TAGS[lang], {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    });
    return {
      lang,
      t: (key, vars) => interpolate(messages[key] ?? fallback[key] ?? key, vars),
      formatDate: (iso) => {
        const d = new Date(`${iso}T00:00:00Z`);
        return Number.isNaN(d.getTime()) ? iso : dateFormat.format(d);
      },
      isDraftTranslation: lang !== 'en' && messages._meta.status !== 'approved',
    };
  }, [lang]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
