import { useEffect, useState } from 'react';
import { pauseSpeaking, resumeSpeaking, speak, stopSpeaking, useSpeaker, useVoice } from '../../lib/speech';

export function WorkshopSpeech({ caption, label = 'Read this step aloud' }: { caption: string; label?: string }) {
  const voice = useVoice('en', true);
  const { id, speaking } = useSpeaker();
  const [enabled, setEnabled] = useState(false);
  const [pausedAt, setPausedAt] = useState<string | null>(null);
  const paused = pausedAt === caption;

  useEffect(() => {
    if (enabled && voice) speak(id, caption, voice);
  }, [caption, enabled, id, voice]);

  if (!voice) return null;
  return (
    <div className="workshop-actions" role="group" aria-label="Narration playback">
      <button className="btn" type="button" onClick={() => {
        if (!enabled) {
          setEnabled(true);
        } else if (!speaking) {
          setPausedAt(null);
          speak(id, caption, voice);
        } else if (paused) {
          resumeSpeaking(id);
          setPausedAt(null);
        } else {
          pauseSpeaking(id);
          setPausedAt(caption);
        }
      }}>{!speaking ? label : paused ? 'Resume narration' : 'Pause narration'}</button>
      {enabled && <button className="btn" type="button" onClick={() => { stopSpeaking(); setPausedAt(null); setEnabled(false); }}>Turn narration off</button>}
    </div>
  );
}
