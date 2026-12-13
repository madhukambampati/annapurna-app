import type { TutorLanguage } from './studyNotes';

export const MODEL_NAME = 'Qwen3 0.6B';
export const MODEL_BYTES = 639_446_688;
export const MODEL_URL = 'https://huggingface.co/Qwen/Qwen3-0.6B-GGUF/resolve/23749fefcc72300e3a2ad315e1317431b06b590a/Qwen3-0.6B-Q8_0.gguf';
export const MAX_CONTEXT = 1_450;

export type TutorRequest =
  | { type: 'load' | 'remove' | 'cancel' }
  | { type: 'ask'; question: string; context: string; language: TutorLanguage };

export type TutorResponse =
  | { type: 'ready' | 'removed' | 'absent' | 'cancelled' }
  | { type: 'progress'; percent: number }
  | { type: 'result'; text: string; truncated: boolean }
  | { type: 'error'; operation: 'load' | 'remove' | 'ask' };
