import { createContext } from 'react';
import type { Vars } from './format';
import type { MessageKey } from './messages';
import type { Lang } from './languages';

export interface I18nValue {
  lang: Lang;
  t: (key: MessageKey, vars?: Vars) => string;
  formatDate: (isoDate: string) => string;
  /** True when the active UI translation has not been approved by the owner. */
  isDraftTranslation: boolean;
}

export const I18nContext = createContext<I18nValue | null>(null);
