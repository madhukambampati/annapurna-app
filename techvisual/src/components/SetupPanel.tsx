import { lazy } from '../lib/lazy';
import { Suspense, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { LessonContent } from '../content/schema';
import { browserProjects } from '../data/setup/browserProjects';
import { useI18n } from '../i18n/useI18n';

const SetupSteps = lazy(() => import('./SetupSteps'));

export type SetupTarget =
  | { kind: 'lesson'; id: string; content: LessonContent }
  | { kind: 'project'; id: string };

/** Leave the browser option usable before any local walkthroughs are fetched. */
export function SetupPanel(target: SetupTarget) {
  const { t } = useI18n();
  const { hash, state } = useLocation();
  const [opened, setOpened] = useState(hash === '#setup');
  const project = target.kind === 'project';
  const practice = target.kind === 'lesson'
    ? { url: '#experiment', task: target.content.experiment.intro }
    : browserProjects[target.id]!;

  useEffect(() => {
    if (!project || !hash) return;
    const element = document.getElementById(hash.slice(1));
    if (element instanceof HTMLDetailsElement) element.open = true;
    element?.scrollIntoView({ block: 'start' });
  }, [project, hash]);

  return (
    <details className="example-guide" id="setup" onToggle={event => {
      if (event.currentTarget.open) setOpened(true);
    }}>
      <summary>{t('setup.title')}</summary>
      <div className="example-guide__browser">
        <p><strong>{t('setup.free')}</strong></p>
        <p>{practice.task}</p>
        {project && <p>{t('setup.browserProject')}</p>}
        <Link to={practice.url}>{t('setup.practice')}</Link>
        {!project && state === 'assignment' && <p><Link to="#assignment">{t('setup.return')}</Link></p>}
      </div>
      {opened && (
        <Suspense fallback={<p role="status">{t('setup.loading')}</p>}>
          <SetupSteps {...target} />
        </Suspense>
      )}
    </details>
  );
}
