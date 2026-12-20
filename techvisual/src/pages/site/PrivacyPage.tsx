import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { analyticsStatement, PRIVACY } from '../../data/site';
import { InfoPage } from './InfoPage';

export default function PrivacyPage() {
  const { hash, key } = useLocation();
  useEffect(() => {
    if (hash !== '#visitor-count') return;
    const section = document.getElementById('visitor-count');
    section?.focus({ preventScroll: true });
    section?.scrollIntoView?.({ block: 'start' });
  }, [hash, key]);

  return (
    <InfoPage page={PRIVACY} path="/privacy" navLabel="nav.privacy">
      <section>
        <h2>Analytics</h2>
        <p data-testid="analytics-statement">{analyticsStatement()}</p>
      </section>
      <p>
        Manage or delete your data on <Link to="/my-learning">My Learning</Link>.
      </p>
    </InfoPage>
  );
}
