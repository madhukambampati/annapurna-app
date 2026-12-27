import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ExternalLink } from '../../components/ui';
import { checkPage, type PageResult } from './checkPage';
import './first-page.css';

const titleExample = '<h1>Collection desk</h1>';
const noteExample = '<p>Bring your receipt.</p>';
const styleExample = 'p { font-weight: bold; }';

export default function FirstPage() {
  const { hash } = useLocation();
  const section = useRef<HTMLDetailsElement>(null);
  const [html, setHTML] = useState('');
  const [css, setCSS] = useState('');
  const [result, setResult] = useState<PageResult>();
  const preview = result && 'preview' in result ? result.preview : undefined;
  useEffect(() => {
    const el = section.current;
    if (hash !== '#html-css' || !el) return;
    const parent = el.parentElement?.closest('details');
    if (parent) parent.open = true;
    el.open = true;
    el.scrollIntoView({ block: 'start' });
  }, [hash]);

  return <details className="first-page" id="html-css" ref={section}>
    <summary>HTML &amp; CSS from the start · 5 min</summary>
    <p>HTML tells a browser what each part of a page means. CSS tells it how those parts should look. Think of a notice at a pickup desk. A title names the desk and a sentence tells visitors what to bring.</p>
    <p>Build that notice from scratch. This short practice is optional and runs only in this tab.</p>
    <h3>1. Give the page a title</h3>
    <p>A tag is a name between angle brackets. Write <code>{titleExample}</code> and press Preview. The opening tag starts the main heading. The closing tag ends it. Use your own desk name.</p>
    <h3>2. Add an instruction</h3>
    <p>On a new line, put a sentence between paragraph tags, like <code>{noteExample}</code>. A heading helps screen readers find the page topic. Large text alone cannot do that.</p>
    <label>HTML for the notice
      <textarea rows={3} maxLength={300} spellCheck={false} value={html} onChange={e => { setHTML(e.target.value); setResult(undefined); }}/>
    </label>
    <h3>3. Make the instruction stand out</h3>
    <p>Try <code>{styleExample}</code>. The selector <code>p</code> picks paragraphs. Inside the braces, <code>font-weight</code> names the setting and <code>bold</code> gives its value.</p>
    <label>CSS for the notice
      <textarea rows={2} maxLength={100} spellCheck={false} value={css} onChange={e => { setCSS(e.target.value); setResult(undefined); }}/>
    </label>
    <div className="first-page__actions">
      <button type="button" className="btn btn--primary" onClick={() => setResult(checkPage(html, css))}>Preview notice</button>
      <button type="button" className="btn" onClick={() => { setHTML(''); setCSS(''); setResult(undefined); }}>Start over</button>
    </div>
    {preview && <div className="first-page__preview" role="group" aria-label="Notice preview" data-bold={preview.bold}>
      <div role="heading" aria-level={4}>{preview.title}</div>
      {preview.note && <p>{preview.note}</p>}
    </div>}
    <p role="status">{result && ('error' in result ? result.error : result.message)}</p>
    <details>
      <summary>Check yourself · What if you replace p with h1 in the CSS?</summary>
      <p>Only the heading is selected. The paragraph loses its bold style. Try it, then switch back to <code>p</code> and preview again.</p>
    </details>
    <p>Further reading on MDN · <ExternalLink href="https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Your_first_website/Creating_the_content">Writing HTML</ExternalLink> · <ExternalLink href="https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Your_first_website/Styling_the_content">Writing CSS</ExternalLink></p>
    <Link to="/learn/programming/how-browsers-render">Next · See how the browser draws a page →</Link>
  </details>;
}
