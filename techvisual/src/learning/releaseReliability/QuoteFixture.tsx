import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../../i18n/useI18n';
import { checkoutTotal } from '../browserCheckout';
import { PROFILES } from './sim';

export function QuoteFixture() {
  const { t } = useI18n();
  const [latency, setLatency] = useState<'fast' | 'slow'>('fast');
  const [broken, setBroken] = useState(false);
  const [quote, setQuote] = useState<'idle' | 'pending' | number>('idle');
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return <section className="panel quote-fixture" aria-labelledby="live-quote">
    <h2 id="live-quote">{t('flake.fixture')}</h2>
    <p>{t('flake.fixtureText')}</p>
    <label>{t('flake.latency')} <select value={latency} onChange={(event) => {
      setLatency(event.target.value === 'slow' ? 'slow' : 'fast');
      window.clearTimeout(timer.current);
      setQuote('idle');
    }}>
      <option value="fast">{t('flake.fast')}</option>
      <option value="slow">{t('flake.slow')}</option>
    </select></label>
    <label><input type="checkbox" checked={broken} onChange={(event) => {
      setBroken(event.target.checked);
      window.clearTimeout(timer.current);
      setQuote('idle');
    }} /> {t('flake.seedWrongTotal')}</label>
    <button className="platform-button" type="button" onClick={() => {
      window.clearTimeout(timer.current);
      setQuote('pending');
      timer.current = window.setTimeout(() => {
        setQuote(checkoutTotal(2, broken ? 'seeded' : 'fixed'));
      }, latency === 'slow' ? PROFILES.slowCi[0] : PROFILES.desktop[0]);
    }}>{t('flake.request')}</button>
    <p role="status" aria-label={t('flake.quoteStatus')}>{typeof quote === 'number'
      ? t('browser.cents', { cents: quote })
      : t(quote === 'pending' ? 'flake.quotePending' : 'flake.quoteIdle')}</p>
  </section>;
}
