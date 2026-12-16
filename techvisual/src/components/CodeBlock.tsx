import { CopyButton } from './CopyButton';

/** A code sample with a language label and a copy button (copy is optional: it needs the Clipboard API). */
export function CodeBlock({ code, language }: { code: string; language: string }) {
  const canCopy = typeof navigator !== 'undefined' && typeof navigator.clipboard?.writeText === 'function';
  return (
    <div className="code-sample">
      <div className="code-sample__bar">
        <span className="code-sample__lang">{language}</span>
        {canCopy && <CopyButton key={code} text={code} />}
      </div>
      {/* Long code scrolls sideways; keyboard users must be able to focus it to scroll (WCAG 2.1.1). */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <pre tabIndex={0}>
        <code>{code}</code>
      </pre>
    </div>
  );
}
