import { Link } from 'react-router-dom';
import { Card, LevelBadge, Minutes, PageHeader } from '../../components/ui';
import { WORKPLACE_PAGE } from '../../data/pages';
import { TICKETS, ticketListId, ticketPath } from '../../data/workplace';
import { useI18n } from '../../i18n/useI18n';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { useProgress } from '../../platform/progress/store';
import { pageTitle } from '../../seo/meta';

export default function WorkplacePage() {
  const { t } = useI18n();
  const progress = useProgress();
  const crumbs = [{ name: t('nav.home'), path: '/' }, { name: t('nav.workplace'), path: '/workplace' }];
  useDocumentHead({ title: pageTitle(WORKPLACE_PAGE.title, t('site.name')), description: WORKPLACE_PAGE.description, path: '/workplace', breadcrumbs: crumbs });
  return (
    <>
      <PageHeader title={WORKPLACE_PAGE.title} intro={<p>{WORKPLACE_PAGE.intro}</p>} crumbs={crumbs} />
      <p><Link to="/engineering#cases">Join a simulated on-call investigation</Link></p>
      <ul className="card-grid" data-testid="ticket-list">
        {TICKETS.map((tk) => {
          const done = progress.checklists[ticketListId(tk.id)]?.length ?? 0;
          return (
            <Card
              headingLevel={2}
              key={tk.id}
              to={ticketPath(tk.id)}
              title={tk.title}
              summary={tk.summary}
              eyebrow={`${tk.key} · ${tk.role}`}
              testId={`ticket-card-${tk.id}`}
              meta={
                <>
                  <LevelBadge level={tk.level} />
                  <Minutes minutes={tk.minutes} />
                  {done > 0 && <span className="meta-chip">{done} of {tk.acceptance.length} criteria met</span>}
                </>
              }
            />
          );
        })}
      </ul>
    </>
  );
}
