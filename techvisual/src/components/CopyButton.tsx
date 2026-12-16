import { useEffect, useState } from 'react';

export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [state, setState] = useState<'idle' | 'copying' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    if (state !== 'copied') return;
    const timer = window.setTimeout(() => setState('idle'), 2500);
    return () => window.clearTimeout(timer);
  }, [state]);

  async function copy() {
    if (state === 'copying') return;
    setState('copying');
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch {
      setState('failed');
    }
  }

  return (
    <>
      <button type="button" className="btn btn--quiet btn--small" onClick={copy}>
        {state === 'copied' ? 'Copied' : state === 'failed' ? 'Retry copy' : label}
      </button>
      <span role="status" aria-live="polite" aria-atomic="true" className="visually-hidden">
        {state === 'copied' && 'Copied to clipboard.'}
        {state === 'failed' && 'Copy failed. Select the text and copy it manually.'}
      </span>
    </>
  );
}
