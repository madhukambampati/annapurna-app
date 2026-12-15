import { useEffect, useState } from 'react';
import { LANGUAGE_TAGS } from '../../i18n/languages';
import { useI18n } from '../../i18n/useI18n';
import { pauseSpeaking, resumeSpeaking, speak, stopSpeaking, useReadAloudPref, useSpeaker, useVoice } from '../../lib/speech';

/** Longest a step waits for the voice before Play moves on anyway (some browsers never fire `end`). */
export const MAX_SPEECH_WAIT_MS = 30_000;

export interface ReadAloudControl {
  /** A voice exists on this device, so the toggle can be offered. */
  available: boolean;
  on: boolean;
  setOn: (on: boolean) => void;
  /** Require an explicit playback action even when a previous visit saved the preference. */
  start: () => void;
  /** Autoplay should wait: the voice is still reading this step. */
  holding: boolean;
  voice: SpeechSynthesisVoice | null;
  speakerId: symbol;
  speaking: boolean;
  pause: () => void;
  resume: () => void;
}

/**
 * Optional Read aloud for diagram steps (DECISIONS.md D-020). Off by default;
 * the written caption always carries the full explanation.
 */
export function useStepReadAloud(): ReadAloudControl {
  const { lang } = useI18n();
  const voice = useVoice(LANGUAGE_TAGS[lang], true);
  const [pref, setPref] = useReadAloudPref();
  const [started, setStarted] = useState(false);
  const { id, speaking } = useSpeaker();
  const [stuck, setStuck] = useState(false);
  const on = pref && voice !== null;

  useEffect(() => {
    if (!speaking) return;
    const t = window.setTimeout(() => setStuck(true), MAX_SPEECH_WAIT_MS);
    return () => {
      window.clearTimeout(t);
      setStuck(false);
    };
  }, [speaking]);

  return { available: voice !== null, on, holding: on && speaking && !stuck, voice: started ? voice : null, speakerId: id, speaking,
    setOn: (next) => { setPref(next); setStarted(next); },
    start: () => { if (on) setStarted(true); },
    pause: () => { if (on) pauseSpeaking(id); },
    resume: () => { if (on) resumeSpeaking(id); },
  };
}

/** Reads the current step aloud whenever it changes, while Read aloud is on. */
export function useSpeakStep(control: ReadAloudControl, index: number, text: string) {
  const { on, voice, speakerId } = control;
  useEffect(() => {
    if (on && voice) speak(speakerId, text, voice);
    // Speak once per step (and when turned on), not on every re-render of the same text.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, voice, speakerId, index]);
  useEffect(() => {
    if (!on) stopSpeaking();
  }, [on]);
}
