import { Link } from 'react-router-dom';
import { analyticsStatement, PRIVACY } from '../../data/site';
import { InfoPage } from './InfoPage';

export default function PrivacyPage() {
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
