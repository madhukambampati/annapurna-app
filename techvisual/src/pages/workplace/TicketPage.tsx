import { useEffect, useId, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Checklist } from '../../components/Checklist';
import { RelatedLinks } from '../../components/RelatedLinks';
import { BookmarkButton, LevelBadge, Minutes, PageHeader } from '../../components/ui';
import { findTicket, ticketListId, ticketPath, type Ticket } from '../../data/workplace';
import { itemKey } from '../../data/types';
import { useI18n } from '../../i18n/useI18n';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { visit } from '../../platform/progress/model';
import { useProgressUpdate } from '../../platform/progress/store';
import { pageTitle } from '../../seo/meta';
import NotFoundPage from '../NotFoundPage';

export default function TicketPage() {
  const { ticketId } = useParams();
  const tk = findTicket(ticketId);
  if (!tk) return <NotFoundPage />;
  return <TicketView key={tk.id} tk={tk} />;
}

function TicketView({ tk }: { tk: Ticket }) {
  const { t } = useI18n();
  const update = useProgressUpdate();
  const [showRef, setShowRef] = useState(false);
  const draftId = useId();
  const crumbs = [
    { name: t('nav.home'), path: '/' },
    { name: t('nav.workplace'), path: '/workplace' },
    { name: tk.title, path: ticketPath(tk.id) },
  ];
  useDocumentHead({ title: pageTitle(tk.title, t('site.name')), description: tk.summary, path: ticketPath(tk.id), breadcrumbs: crumbs });
  useEffect(() => update((p) => visit(p, itemKey('workplace', tk.id), new Date())), [tk.id, update]);
  return (
    <article data-testid="ticket" data-ticket={tk.id}>
      <PageHeader title={tk.title} eyebrow={`Virtual workplace · ${tk.role}`} crumbs={crumbs}>
        <div className="lesson__meta">
          <LevelBadge level={tk.level} />
          <Minutes minutes={tk.minutes} />
          <BookmarkButton itemKey={itemKey('workplace', tk.id)} label={tk.title} />
        </div>
      </PageHeader>

      <section className="ticket" aria-labelledby="ticket-heading">
        <h2 id="ticket-heading">
          <span className="ticket__key">{tk.key}</span> {tk.title}
        </h2>
        <dl className="ticket__fields">
          <div><dt>Priority</dt><dd>{tk.priority}</dd></div>
          <div><dt>Raised by</dt><dd>{tk.from}</dd></div>
          <div><dt>Assigned to</dt><dd>You ({tk.role})</dd></div>
        </dl>
        {tk.description.map((p) => <p key={p}>{p}</p>)}
        {tk.attachments.map((a) => (
          <div key={a.name}>
            <h3>{a.name}</h3>
            <pre className="quiz__context">{a.lines.join('\n')}</pre>
          </div>
        ))}
      </section>

      <section aria-labelledby="deliver-heading">
        <h2 id="deliver-heading">Your deliverable</h2>
        <p>{tk.deliverable}</p>
        <label htmlFor={draftId} className="small">
          Draft here if you like (not saved, never sent anywhere)
        </label>
        <textarea id={draftId} rows={6} className="question__answer" maxLength={10000} />
      </section>

      <section aria-labelledby="accept-heading">
        <h2 id="accept-heading">Acceptance criteria</h2>
        <p className="muted small">Check your deliverable honestly against each point.</p>
        <Checklist listId={ticketListId(tk.id)} items={tk.acceptance} label="Acceptance criteria met" testId="ticket-criteria" />
      </section>

      <section aria-labelledby="ref-heading">
        <h2 id="ref-heading">Reference approach</h2>
        {showRef ? (
          <div data-testid="ticket-reference">
            {tk.reference.map((p) => <p key={p}>{p}</p>)}
            <p className="small muted">This is one good approach, not the only correct one.</p>
          </div>
        ) : (
          <button type="button" className="btn" onClick={() => setShowRef(true)} data-testid="show-reference">
            Show the reference approach
          </button>
        )}
      </section>

      <section aria-labelledby="related-heading">
        <h2 id="related-heading">Related practice</h2>
        <RelatedLinks keys={tk.practice} />
        <p>
          <Link to="/workplace">All tickets</Link>
        </p>
      </section>
    </article>
  );
}
