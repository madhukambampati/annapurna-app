import en from './ui/en.json';
import te from './ui/te.json';
import type { Lang } from './languages';

export type MessageKey = Exclude<keyof typeof en, '_meta'>;

export interface MessageMeta {
  language: string;
  status: string;
}

export type Messages = Record<MessageKey, string> & { _meta: MessageMeta };

export const UI_MESSAGES: Record<Lang, Messages> = {
  en: en as Messages,
  te: te as Messages,
};

export const DRAFT_STATUS = 'machine-drafted, needs owner review';
