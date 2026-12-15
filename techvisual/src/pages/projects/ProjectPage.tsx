import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Checklist } from '../../components/Checklist';
import { SetupPanel } from '../../components/SetupPanel';
import { RelatedLinks } from '../../components/RelatedLinks';
import { BookmarkButton, LevelBadge, PageHeader } from '../../components/ui';
import { findPath } from '../../data/careers';
import { findProject, projectListId, projectPath, type Project } from '../../data/projects';
import { itemKey } from '../../data/types';
import { useI18n } from '../../i18n/useI18n';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { visit } from '../../platform/progress/model';
import { useProgressUpdate } from '../../platform/progress/store';
import { CheckoutWorkbench } from '../../practice/CheckoutWorkbench';
import { pageTitle } from '../../seo/meta';
import NotFoundPage from '../NotFoundPage';

export default function ProjectPage() {
  const { projectId } = useParams();
  const p = findProject(projectId);
  if (!p) return <NotFoundPage />;
  return <ProjectView key={p.id} p={p} />;
}

function ProjectView({ p }: { p: Project }) {
  const { t } = useI18n();
  const update = useProgressUpdate();
  const crumbs = [
    { name: t('nav.home'), path: '/' },
    { name: t('nav.projects'), path: '/projects' },
    { name: p.title, path: projectPath(p.id) },
  ];
  useDocumentHead({ title: pageTitle(`${p.title} (portfolio project)`, t('site.name')), description: p.summary, path: projectPath(p.id), breadcrumbs: crumbs });
  useEffect(() => update((pr) => visit(pr, itemKey('project', p.id), new Date())), [p.id, update]);
  return (
    <article data-testid="project" data-project={p.id}>
      <PageHeader title={p.title} eyebrow="Portfolio project" crumbs={crumbs} intro={p.brief.map((x) => <p key={x}>{x}</p>)}>
        <div className="lesson__meta">
          <LevelBadge level={p.level} />
          <span className="meta-chip">{p.hours}</span>
          <BookmarkButton itemKey={itemKey('project', p.id)} label={p.title} />
        </div>
      </PageHeader>
      <p>
        Fits:{' '}
        {p.paths.map((id, i) => (
          <span key={id}>
            {i > 0 && ', '}
            <Link to={`/career-paths/${id}`}>{findPath(id)?.title ?? id}</Link>
          </span>
        ))}
      </p>
      <SetupPanel kind="project" id={p.id} />
      <section aria-labelledby="req-heading">
        <h2 id="req-heading">Requirements</h2>
        <ul>{p.requirements.map((x) => <li key={x}>{x}</li>)}</ul>
      </section>
      {p.workbench && <CheckoutWorkbench kind={p.workbench} projectId={p.id} />}
      {p.starters && (
        <section aria-labelledby="starters-heading">
          <h2 id="starters-heading">Starter files</h2>
          <p>{p.starterIntro ?? <>Download and run these on your own machine. They use synthetic data and need no accounts, servers or credentials. For the browser specs, set <code>TECHVISUAL_ORIGIN</code> to the address serving this site.</>}</p>
          <ul className="link-list" data-testid="starters">
            {p.starters.map((f) => (
              <li key={f.file}>
                <a href={`/starters/${f.file}`} download>{f.label}</a> <code className="small">{f.file}</code>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section aria-labelledby="steps-heading">
        <h2 id="steps-heading">Steps</h2>
        <p className="muted small">Tick steps as you finish them. This is saved only in this browser.</p>
        <Checklist listId={projectListId(p.id)} items={p.steps} label="Project steps completed" testId="project-steps" />
      </section>
      <section aria-labelledby="stretch-heading">
        <h2 id="stretch-heading">Stretch goals</h2>
        <ul>{p.stretch.map((x) => <li key={x}>{x}</li>)}</ul>
      </section>
      <section aria-labelledby="show-heading">
        <h2 id="show-heading">Show it to employers</h2>
        <ul>{p.showcase.map((x) => <li key={x}>{x}</li>)}</ul>
      </section>
      <section aria-labelledby="tools-heading">
        <h2 id="tools-heading">Free tools that are enough</h2>
        <ul className="chip-list">{p.tools.map((x) => <li key={x}>{x}</li>)}</ul>
        <p className="small muted">If you use a cloud account, set a budget alert first and delete resources when you finish.</p>
      </section>
      <section aria-labelledby="related-heading">
        <h2 id="related-heading">Prepare with TechVisual</h2>
        <RelatedLinks keys={p.practice} />
      </section>
    </article>
  );
}
