import { useI18n } from '../../i18n/useI18n';
import { LANGUAGE_TAGS } from '../../i18n/languages';
import { speak, stopSpeaking, useSpeaker, useVoice } from './narration';

/** Reads a block of lesson text aloud. Renders nothing where no voice exists. */
export function ListenButton({ text, testId }: { text: string; testId?: string }) {
  const { lang } = useI18n();
  const voice = useVoice(LANGUAGE_TAGS[lang]);
  const { id, speaking } = useSpeaker();
  if (!voice) return null;
  return (
    <button
      type="button"
      className="listen-btn"
      aria-pressed={speaking}
      onClick={() => (speaking ? stopSpeaking() : speak(id, text, voice))}
      data-testid={testId}
      data-speaking={speaking}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {speaking ? <path d="M7 7h10v10H7z" /> : <path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6" />}
      </svg>
      {/* UI strings were removed with the feature; restore them in src/i18n/ui if this returns. */}
      {speaking ? 'Stop' : 'Listen'}
    </button>
  );
}
