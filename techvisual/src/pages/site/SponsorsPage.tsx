import { ExternalLink } from '../../components/ui';
import { SPONSORS, SPONSORS_PAGE } from '../../data/site';
import { InfoPage } from './InfoPage';

export default function SponsorsPage() {
  return (
    <InfoPage page={SPONSORS_PAGE} path="/sponsors" navLabel="nav.sponsors">
      <section>
        <h2>Current sponsors</h2>
        {SPONSORS.length === 0 ? (
          <p data-testid="no-sponsors">TechVisual has no sponsors at the moment. It is hosted on a free static plan.</p>
        ) : (
          <ul>
            {SPONSORS.map((s) => (
              <li key={s.name}>
                <span className="badge">Sponsor</span> <ExternalLink href={s.url}>{s.name}</ExternalLink>: {s.description}
              </li>
            ))}
          </ul>
        )}
      </section>
    </InfoPage>
  );
}
