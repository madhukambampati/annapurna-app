import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/useI18n';
import { CASES, checkoutCases, checkoutTotal, MAX_QUANTITY, type CaseId } from './browserCheckout';
import { LEARNING_PAGES } from './catalogue';
import { loadLearning, saveLearning } from './learningProgress';
import { useLearningHead } from './useLearningHead';

export default function BrowserCheckoutPage() {
  const { t } = useI18n();
  const [quantity, setQuantity] = useState(1);
  const [candidate, setCandidate] = useState<'fixed' | 'seeded'>('seeded');
  const [cases, setCases] = useState<CaseId[]>([]);
  const [results, setResults] = useState<ReturnType<typeof checkoutCases>>([]);
  const [saved, setSaved] = useState<boolean | null>(null);
  useLearningHead('browser');

  return <article className="lesson">
    <Link className="back-link" to={LEARNING_PAGES.qa.path}>← {t('qa.title')}</Link>
    <h1>{t('browser.title')}</h1>
    <p>{t('browser.description')}</p>
    <p>{t('browser.prerequisite')} <Link to={LEARNING_PAGES.project.path}>{t('project.title')}</Link></p>
    <section className="panel" aria-labelledby="checkout-heading">
      <h2 id="checkout-heading">{t('browser.fixture')}</h2>
      <label>{t('browser.candidate')} <select value={candidate} onChange={(event) => {
        setCandidate(event.target.value === 'fixed' ? 'fixed' : 'seeded');
        setQuantity(1);
      }}>
        <option value="seeded">{t('browser.seeded')}</option>
        <option value="fixed">{t('browser.fixed')}</option>
      </select></label>
      <p>{t('browser.quantity', { quantity })}</p>
      <button className="platform-button" type="button" onClick={() => setQuantity(quantity + 1)} disabled={quantity >= MAX_QUANTITY}>{t('browser.add')}</button>
      {' '}<button className="platform-button" type="button" onClick={() => setQuantity(1)}>{t('browser.reset')}</button>
      <p role="status" aria-label={t('browser.subtotal')}>{t('browser.cents', { cents: checkoutTotal(quantity, candidate) })}</p>
    </section>
    <section aria-labelledby="browser-suite">
      <h2 id="browser-suite">{t('browser.suite')}</h2>
      <p>{t('browser.scope')}</p>
      <fieldset className="platform-options">
        <legend>{t('browser.checks')}</legend>
        {CASES.map((id) => <label key={id}>
          <input type="checkbox" checked={cases.includes(id)} onChange={(event) => {
            setCases(event.target.checked ? [...cases, id] : cases.filter((item) => item !== id));
            setResults([]);
            setSaved(null);
          }} />
          {t(`browser.case.${id}`)}
        </label>)}
      </fieldset>
      <button className="platform-button" type="button" disabled={cases.length === 0} onClick={() => {
        setResults(checkoutCases(cases));
        if (cases.length === CASES.length) setSaved(saveLearning({ ...loadLearning(), browser: true }));
      }}>{t('browser.run')}</button>
      {results.length > 0 && <ul aria-label={t('browser.results')} aria-live="polite">
        {results.map((result) => <li key={result.id}>{t(`browser.case.${result.id}`)} · {t('project.output', { expected: result.expected, fixed: result.fixed, broken: result.seeded })}</li>)}
      </ul>}
      {saved !== null && <p role="status">{t(saved ? 'browser.saved' : 'dashboard.saveFailed')}</p>}
    </section>
    <h2>{t('browser.real')}</h2>
    <p>{t('browser.instructions')}</p>
    <a href="/starters/checkout-browser.spec.js" download>{t('browser.download')}</a>
    <ul>
      <li><a href="https://playwright.dev/docs/locators">{t('browser.locators')}</a></li>
      <li><a href="https://playwright.dev/docs/browser-contexts">{t('browser.contexts')}</a></li>
      <li><a href="https://playwright.dev/docs/test-assertions">{t('browser.assertions')}</a></li>
    </ul>
  </article>;
}
