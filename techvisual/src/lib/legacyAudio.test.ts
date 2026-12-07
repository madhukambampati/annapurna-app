import { describe, expect, it, vi } from 'vitest';
import { silenceLegacyNarration } from './legacyAudio';
import { storage, STORAGE_KEYS } from './storage';

const sources = import.meta.glob<string>('../**/*.{ts,tsx}', { eager: true, query: '?raw', import: 'default' });

describe('old narration is gone; Read aloud is the only speech', () => {
  it('deletes an old preference and cancels speech', () => {
    storage.set(STORAGE_KEYS.narration, JSON.stringify({ on: true }));
    const cancel = vi.fn();
    silenceLegacyNarration({ speechSynthesis: { cancel } } as unknown as Window & typeof globalThis);
    expect(storage.get(STORAGE_KEYS.narration)).toBeNull();
    expect(cancel).toHaveBeenCalled();
  });

  it('only src/lib/speech.ts talks to speech synthesis, and only the diagram Read aloud uses it', () => {
    const offenders = Object.entries(sources)
      .filter(([p]) => !/(^|\/)(speech|legacyAudio)(\.test)?\.ts$/.test(p))
      .filter(([, src]) => /ListenButton|SpeechSynthesisUtterance|speechSynthesis\.speak/.test(src))
      .map(([p]) => p);
    const importers = Object.entries(sources)
      .filter(([p]) => !/(^|\/)speech(\.test)?\.ts$/.test(p))
      .filter(([, src]) => /from '[./]*\/?(lib\/)?speech'/.test(src))
      .map(([p]) => p);
    expect(importers).toEqual(['../engine/react/useReadAloud.ts']);
    expect(Object.keys(sources).length).toBeGreaterThan(100);
    expect(offenders).toEqual([]);
  });
});
