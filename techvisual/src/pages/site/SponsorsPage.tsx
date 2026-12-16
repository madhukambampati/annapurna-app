import { Link } from 'react-router-dom';
import { CopyButton } from '../../components/CopyButton';
import { Icon } from '../../components/Icons';
import { SupportLink } from '../../components/SupportLink';
import { SPONSORS, SPONSORS_PAGE } from '../../data/site';
import { ENQUIRY, SUPPORT } from '../../data/support';
import { InfoPage } from './InfoPage';

function SupportOptions() {
  return (
    <>
      <div className="support-options">
        {(['coffee', 'sponsor'] as const).map(kind => (
          <section key={kind} className="support-option">
            <span className="support-symbol"><Icon name={kind === 'coffee' ? 'coffee' : 'layers'} /></span>
            <h2>{SUPPORT[kind].title}</h2>
            <p>{SUPPORT[kind].description}</p>
            <SupportLink kind={kind} />
          </section>
        ))}
      </div>
      <details className="support-enquiry">
        <summary>Example sponsorship enquiry</summary>
        <p>Replace the bracketed details before sending. Copying this message only puts it on your clipboard.</p>
        <blockquote>{ENQUIRY}</blockquote>
        {typeof navigator.clipboard?.writeText === 'function' && <CopyButton text={ENQUIRY} label="Copy enquiry" />}
      </details>
      <p className="support-privacy">Both links open external sites. Your learning data stays here. <Link to="/privacy">Privacy details</Link></p>
    </>
  );
}

export default function SponsorsPage() {
  return (
    <InfoPage page={SPONSORS_PAGE} path="/sponsors" navLabel="nav.sponsors" afterIntro={<SupportOptions />}>
      <section>
        <h2>Current sponsors</h2>
        {SPONSORS.length === 0 ? (
          <p data-testid="no-sponsors">TechVisual has no sponsors at the moment.</p>
        ) : (
          <ul>
            {SPONSORS.map((s) => (
              <li key={s.name}>
                <span className="badge">Sponsor</span> <a href={s.url} target="_blank" rel="sponsored noopener noreferrer">{s.name}</a> — {s.description}
              </li>
            ))}
          </ul>
        )}
      </section>
    </InfoPage>
  );
}
