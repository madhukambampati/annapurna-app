import { storage, STORAGE_KEYS } from './storage';

/**
 * Voice narration is disabled (DECISIONS.md D-017). Earlier versions could
 * leave a saved "narration on" preference or speech still playing. This
 * removes the preference and cancels any speech; it is called at start-up and
 * on every route change so audio can never come back on by itself.
 */
export function silenceLegacyNarration(win: (Window & typeof globalThis) | undefined = typeof window === 'undefined' ? undefined : window): void {
  storage.remove(STORAGE_KEYS.narration);
  try {
    win?.speechSynthesis?.cancel();
  } catch {
    // Some browsers throw if speech synthesis is unavailable; nothing to cancel.
  }
}
