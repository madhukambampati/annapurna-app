import { describe, expect, it } from 'vitest';
import { getReadAloudPref, pickVoice, type VoiceLike } from './speech';
import { createSafeStorage } from './storage';

const v = (lang: string, name: string, localService = false, isDefault = false): VoiceLike => ({ lang, name, localService, default: isDefault });

describe('pickVoice', () => {
  it('returns null when no voice speaks the language', () => {
    expect(pickVoice([], 'en')).toBeNull();
    expect(pickVoice([v('hi-IN', 'Hindi')], 'en')).toBeNull();
    expect(pickVoice([v('en-US', 'US')], 'te')).toBeNull();
  });

  it('matches on the base language, including underscore tags', () => {
    expect(pickVoice([v('en_GB', 'UK')], 'en')?.name).toBe('UK');
    expect(pickVoice([v('te-IN', 'Telugu')], 'te')?.name).toBe('Telugu');
  });

  it('prefers on-device voices, then the default, then US/UK/Indian English', () => {
    expect(pickVoice([v('en-US', 'remote'), v('en-AU', 'local', true)], 'en')?.name).toBe('local');
    expect(pickVoice([v('en-GB', 'uk'), v('en-AU', 'default', false, true)], 'en')?.name).toBe('default');
    expect(pickVoice([v('en-ZA', 'za'), v('en-IN', 'in'), v('en-GB', 'gb')], 'en')?.name).toBe('gb');
  });
});

describe('read-aloud preference', () => {
  it('is off unless turned on', () => {
    const store = createSafeStorage(() => window.localStorage);
    window.localStorage.clear();
    expect(getReadAloudPref(store)).toBe(false);
    window.localStorage.setItem('techvisual.readAloud', 'on');
    expect(getReadAloudPref(store)).toBe(true);
    // The old narration setting from earlier versions never turns it on.
    window.localStorage.clear();
    window.localStorage.setItem('techvisual.narration', 'on');
    expect(getReadAloudPref(store)).toBe(false);
  });
});
