import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { storage, STORAGE_KEYS, type SafeStorage } from './storage';

/**
 * Optional "Read aloud" for diagram steps, using the browser's built-in speech
 * synthesis (Web Speech API). Free, runs on the device, sends nothing anywhere.
 * Off by default (DECISIONS.md D-020): voices differ by device, so every step
 * must stay understandable from its written caption alone. Where the browser
 * has no voice for the page language, the toggle is not shown.
 */

export interface VoiceLike {
  lang: string;
  name: string;
  localService: boolean;
  default: boolean;
}

/**
 * Best voice for a language: an exact base-language match is required.
 * Prefer voices on the device (they work offline), then the browser default,
 * then common English accents in a stable order.
 */
export function pickVoice<V extends VoiceLike>(voices: readonly V[], lang: string): V | null {
  const base = lang.toLowerCase().split('-')[0];
  const matching = voices.filter((v) => v.lang.toLowerCase().replace('_', '-').split('-')[0] === base);
  if (matching.length === 0) return null;
  const accent = (v: V) => {
    const order = ['en-us', 'en-gb', 'en-in', 'en-au'];
    const i = order.indexOf(v.lang.toLowerCase().replace('_', '-'));
    return i === -1 ? order.length : i;
  };
  return [...matching].sort(
    (a, b) => Number(b.localService) - Number(a.localService) || Number(b.default) - Number(a.default) || accent(a) - accent(b),
  )[0]!;
}

function synth(): SpeechSynthesis | null {
  return typeof window !== 'undefined' && typeof window.speechSynthesis?.getVoices === 'function' && typeof window.SpeechSynthesisUtterance === 'function'
    ? window.speechSynthesis
    : null;
}

/** Voices load asynchronously in most browsers; re-read them on `voiceschanged`. */
function subscribeVoices(onChange: () => void) {
  const s = synth();
  if (!s) return () => {};
  s.addEventListener?.('voiceschanged', onChange);
  return () => s.removeEventListener?.('voiceschanged', onChange);
}

let cachedVoices: SpeechSynthesisVoice[] = [];
function voicesSnapshot(): SpeechSynthesisVoice[] {
  const next = synth()?.getVoices() ?? [];
  // Some browsers return fresh objects on every call; compare by identity fields
  // so React sees a stable snapshot until the voice list really changes.
  const same = (a: SpeechSynthesisVoice, b: SpeechSynthesisVoice | undefined) =>
    !!b && a.name === b.name && a.lang === b.lang && a.localService === b.localService && a.default === b.default;
  if (next.length !== cachedVoices.length || next.some((v, i) => !same(v, cachedVoices[i]))) cachedVoices = next;
  return cachedVoices;
}
const noVoices: SpeechSynthesisVoice[] = [];

/** The voice for `lang`, or null when narration is not possible here. */
export function useVoice(lang: string, localOnly = false): SpeechSynthesisVoice | null {
  const voices = useSyncExternalStore(subscribeVoices, voicesSnapshot, () => noVoices);
  return pickVoice(localOnly ? voices.filter((voice) => voice.localService) : voices, lang);
}

/** Only one thing speaks at a time across the page; each speaker has an id. */
let currentSpeaker: symbol | null = null;
const listeners = new Set<() => void>();
const setSpeaker = (id: symbol | null) => {
  currentSpeaker = id;
  listeners.forEach((l) => l());
};

export function pauseSpeaking(id: symbol) {
  if (currentSpeaker === id) synth()?.pause();
}

export function resumeSpeaking(id: symbol) {
  if (currentSpeaker === id) synth()?.resume();
}

export function stopSpeaking() {
  synth()?.cancel();
  setSpeaker(null);
}

/**
 * Speak `text`. Calls `onDone` when it finishes or fails (not when it is
 * cancelled by another speaker, which takes over instead).
 */
export function speak(id: symbol, text: string, voice: SpeechSynthesisVoice, onDone?: () => void) {
  const s = synth();
  if (!s) return;
  s.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = 0.95;
  const finish = () => {
    if (currentSpeaker !== id) return;
    setSpeaker(null);
    onDone?.();
  };
  u.onend = finish;
  u.onerror = (e) => {
    // "interrupted"/"canceled" mean someone else started speaking.
    if (e.error === 'interrupted' || e.error === 'canceled') return;
    finish();
  };
  setSpeaker(id);
  if (s.paused) s.resume();
  s.speak(u);
}

function useIsSpeaking(id: symbol): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => currentSpeaker === id,
    () => false,
  );
}

/** A speaker identity for one component, plus whether it is speaking now. Stops on unmount. */
export function useSpeaker() {
  const [id] = useState(() => Symbol('speaker'));
  const speaking = useIsSpeaking(id);
  useEffect(
    () => () => {
      if (currentSpeaker === id) stopSpeaking();
    },
    [id],
  );
  return { id, speaking };
}

/** Whether the learner turned "Read aloud" on; remembered on this device. Off by default. */
export function getReadAloudPref(store: SafeStorage = storage): boolean {
  return store.get(STORAGE_KEYS.readAloud) === 'on';
}

export function useReadAloudPref(): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(() => getReadAloudPref());
  const update = useCallback((next: boolean) => {
    setOn(next);
    storage.set(STORAGE_KEYS.readAloud, next ? 'on' : 'off');
    if (!next) stopSpeaking();
  }, []);
  return [on, update];
}
