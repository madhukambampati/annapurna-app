import { Link, useLocation } from 'react-router-dom';
import { useI18n } from '../i18n/useI18n';
import { PUBLISHED_LANGUAGES, LANGUAGE_NAMES, LANGUAGE_TAGS } from '../i18n/languages';
import { storeLang, switchLangInPath } from '../i18n/preference';

/** Plain links (crawlable, keyboard-friendly); the choice is remembered in localStorage. */
export function LanguageSwitcher() {
  const { lang, t } = useI18n();
  const { pathname, hash } = useLocation();
  if (PUBLISHED_LANGUAGES.length < 2) return null;
  return (
    <nav className="lang-switcher" aria-label={t('lang.label')}>
      <ul>
        {PUBLISHED_LANGUAGES.map((l) => (
          <li key={l}>
            {l === lang ? (
              <span className="lang-switcher__current" aria-current="true" lang={LANGUAGE_TAGS[l]}>
                {LANGUAGE_NAMES[l]}
              </span>
            ) : (
              <Link
                to={switchLangInPath(pathname, l) + hash}
                lang={LANGUAGE_TAGS[l]}
                hrefLang={LANGUAGE_TAGS[l]}
                aria-label={t('lang.switchTo', { language: LANGUAGE_NAMES[l] })}
                onClick={() => storeLang(l)}
                data-testid={`lang-${l}`}
              >
                {LANGUAGE_NAMES[l]}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
