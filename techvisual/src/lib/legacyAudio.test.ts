import { describe, expect, it, vi } from 'vitest';
import { silenceLegacyNarration } from './legacyAudio';
import { storage, STORAGE_KEYS } from './storage';

const sources = import.meta.glob<string>('../**/*.{ts,tsx}', { eager: true, query: '?raw', import: 'default' });

describe('narration is disabled', () => {
  it('deletes an old preference and cancels speech', () => {
    storage.set(STORAGE_KEYS.narration, JSON.stringify({ on: true }));
    const cancel = vi.fn();
    silenceLegacyNarration({ speechSynthesis: { cancel } } as unknown as Window & typeof globalThis);
    expect(storage.get(STORAGE_KEYS.narration)).toBeNull();
    expect(cancel).toHaveBeenCalled();
  });

  it('nothing outside src/disabled imports the narration module or uses speech synthesis', () => {
    const offenders = Object.entries(sources)
      .filter(([p]) => !p.startsWith('../disabled/') && !p.endsWith('legacyAudio.ts') && !p.endsWith('legacyAudio.test.ts'))
      .filter(([, src]) => /disabled\/narration|lib\/narration|ListenButton|SpeechSynthesisUtterance|speechSynthesis\.speak/.test(src))
      .map(([p]) => p);
    expect(Object.keys(sources).length).toBeGreaterThan(100);
    expect(offenders).toEqual([]);
  });
});
