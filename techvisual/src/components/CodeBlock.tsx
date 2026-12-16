import { useEffect, useState } from 'react';

function CopyButton({ code }: { code: string }) {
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
      await navigator.clipboard.writeText(code);
      setState('copied');
    } catch {
      setState('failed');
    }
  }

  return (
    <>
      <button type="button" className="btn btn--quiet btn--small" onClick={copy}>
        {state === 'copied' ? 'Copied' : state === 'failed' ? 'Retry copy' : 'Copy'}
      </button>
      <span role="status" aria-live="polite" aria-atomic="true" className="visually-hidden">
        {state === 'copied' && 'Copied to clipboard.'}
        {state === 'failed' && 'Copy failed. Select the code and copy it manually.'}
      </span>
    </>
  );
}

/** A code sample with a language label and a copy button (copy is optional: it needs the Clipboard API). */
export function CodeBlock({ code, language }: { code: string; language: string }) {
  const canCopy = typeof navigator !== 'undefined' && typeof navigator.clipboard?.writeText === 'function';
  return (
    <div className="code-sample">
      <div className="code-sample__bar">
        <span className="code-sample__lang">{language}</span>
        {canCopy && <CopyButton key={code} code={code} />}
      </div>
      {/* Long code scrolls sideways; keyboard users must be able to focus it to scroll (WCAG 2.1.1). */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <pre tabIndex={0}>
        <code>{code}</code>
      </pre>
    </div>
  );
}
