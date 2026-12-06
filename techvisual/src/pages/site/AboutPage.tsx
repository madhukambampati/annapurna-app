import { Link } from 'react-router-dom';
import { ABOUT } from '../../data/site';
import { InfoPage } from './InfoPage';

export default function AboutPage() {
  return (
    <InfoPage page={ABOUT} path="/about" navLabel="nav.about">
      <p>
        <Link to="/privacy">Privacy</Link> · <Link to="/sponsors">Sponsors</Link> · <Link to="/career-paths">Choose a career path</Link>
      </p>
    </InfoPage>
  );
}
