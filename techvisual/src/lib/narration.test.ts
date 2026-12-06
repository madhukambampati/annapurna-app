import { describe, expect, it } from 'vitest';
import { getNarrationPref, pickVoice, type VoiceLike } from './narration';
import { createSafeStorage } from './storage';

const v = (lang: string, name: string, localService = true, isDefault = false): VoiceLike => ({ lang, name, localService, default: isDefault });

describe('pickVoice', () => {
  it('returns null when no voice speaks the language', () => {
    expect(pickVoice([], 'en')).toBeNull();
    expect(pickVoice([v('en-US', 'remote', false)], 'en')).toBeNull();
    expect(pickVoice([v('hi-IN', 'Hindi')], 'en')).toBeNull();
    expect(pickVoice([v('en-US', 'US')], 'te')).toBeNull();
  });

  it('matches on the base language, including underscore tags', () => {
    expect(pickVoice([v('en_GB', 'UK')], 'en')?.name).toBe('UK');
    expect(pickVoice([v('te-IN', 'Telugu')], 'te')?.name).toBe('Telugu');
  });

  it('prefers on-device voices, then the default, then US/UK/Indian English', () => {
    expect(pickVoice([v('en-US', 'remote', false), v('en-AU', 'local', true)], 'en')?.name).toBe('local');
    expect(pickVoice([v('en-GB', 'uk'), v('en-AU', 'default', true, true)], 'en')?.name).toBe('default');
    expect(pickVoice([v('en-ZA', 'za'), v('en-IN', 'in'), v('en-GB', 'gb')], 'en')?.name).toBe('gb');
  });
});

describe('narration preference', () => {
  it('is off unless turned on', () => {
    const store = createSafeStorage(() => window.localStorage);
    window.localStorage.clear();
    expect(getNarrationPref(store)).toBe(false);
    window.localStorage.setItem('techvisual.narration', 'on');
    expect(getNarrationPref(store)).toBe(true);
  });
});
