import { useEffect, useState } from 'react';
import { useSpeakStep, useStepReadAloud } from '../engine/react/useReadAloud';
import { TraceView } from './TraceView';
import type { Trace } from './types';

export function Playback({ trace, local = false, onEnd }: { trace: Trace; local?: boolean; onEnd?: () => void }) {
  const [index, setIndex] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [interval, setIntervalMs] = useState(2000);
  const narration = useStepReadAloud();
  const { holding } = narration;
  const last = trace.frames.length - 1;
  const note = trace.frames[index]?.note;
  const end = index >= last;
  useSpeakStep(narration, index, note ?? 'Ready. Use Next line to begin or Play to follow automatically.');
  useEffect(() => {
    if (!playing || holding || end) return;
    const timer = window.setTimeout(() => {
      if (index + 1 === last) setPlaying(false);
      setIndex(index + 1);
    }, index === -1 ? 100 : interval);
    return () => window.clearTimeout(timer);
  }, [playing, holding, index, last, end, interval]);
  useEffect(() => {
    if (end) onEnd?.();
  }, [end, onEnd]);
  function move(frame: number) {
    narration.start();
    setPlaying(false);
    setIndex(frame);
  }
  return <>
    <TraceView trace={trace} frame={index} predicting={false} local={local} />
    <div className="coding-controls">
      <button className="btn btn--primary" disabled={end} onClick={() => move(index + 1)}>Next line</button>
      <button className="btn" disabled={index < 0} onClick={() => move(index - 1)}>Previous</button>
      <button className="btn" disabled={end} onClick={() => {
        if (playing) narration.pause();
        else { narration.start(); narration.resume(); }
        setPlaying(!playing);
      }}>{playing ? 'Pause' : 'Play'}</button>
      <select value={interval} aria-label="Playback speed" onChange={e => setIntervalMs(Number(e.target.value))}>
        <option value={4000}>0.5×</option><option value={2000}>1×</option><option value={1000}>2×</option>
      </select>
      <button className="btn" disabled={end} onClick={() => move(last)}>Run to end</button>
      <button className="btn" disabled={index < 0 && !playing} onClick={() => move(-1)}>Restart</button>
      {narration.available && <button className="btn" aria-pressed={narration.on}
        onClick={() => narration.setOn(!narration.on)}>Read aloud {narration.on ? 'on' : 'off'}</button>}
    </div>
    {!narration.available && <p className="small muted">No local English voice available. Follow the captions under the code.</p>}
  </>;
}
