import { lazy } from '../../lib/lazy';
import { Suspense, useEffect, useState, type ComponentType, type LazyExoticComponent } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { BookmarkButton, LevelBadge, Minutes, PageHeader } from '../../components/ui';
import { ASSESSMENTS, assessmentPath } from '../../data/assessments';
import { hasCommandPractice, MODES, practiceMode, type PracticeMode } from '../../data/commandLabs';
import { findLab, labPath, type Lab } from '../../data/labs';
import { findTopic } from '../../data/topics';
import { itemKey } from '../../data/types';
import { useI18n } from '../../i18n/useI18n';
import { getHomeLanguage } from '../../i18n/preference';
import { findLesson, lessonPath } from '../../lessons/registry';
import { storage, STORAGE_KEYS } from '../../lib/storage';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { isLabComplete, visit } from '../../platform/progress/model';
import { useProgress, useProgressUpdate } from '../../platform/progress/store';
import { pageTitle } from '../../seo/meta';
import NotFoundPage from '../NotFoundPage';
import GuidedScene from '../../sims/guided/GuidedScene';
import { LabResetScope } from '../../sims/shared/LabResetControls';
import '../../styles/commands.css';

const NextStudy = lazy(() => import('../../components/StudyFlow').then(module => ({ default: module.NextStudy })));

const GuidedLab = lazy(() => import('../../sims/guided/GuidedLab'));
const LinuxWalkthrough = lazy(() => import('../../sims/linux/LinuxLab').then(module => ({ default: module.LinuxWalkthrough })));

const LAB_COMPONENTS: Record<string, LazyExoticComponent<ComponentType<{ lab: Lab; mode?: PracticeMode }>>> = {
  'structure-workbench': lazy(() => import('../../sims/dsa/StructuresLab')),
  'algorithm-race': lazy(() => import('../../sims/dsa/AlgorithmsLab')),
  'checkout-experiment': lazy(() => import('../../sims/checkout/CheckoutLab')),
  'quantum-circuits': lazy(() => import('../../sims/quantum/QuantumLab')),
  'kubernetes-cluster': lazy(() => import('../../sims/kubernetes/KubernetesLab')),
  networking: lazy(() => import('../../sims/networking/NetworkingLab')),
  kafka: lazy(() => import('../../sims/kafka/KafkaLab')),
  database: lazy(() => import('../../sims/database/DatabaseLab')),
  'api-testing': lazy(() => import('../../sims/api/ApiLab')),
  'ai-evaluation': lazy(() => import('../../sims/ai-eval/EvalLab')),
  'linux-server': lazy(() => import('../../sims/linux/LinuxLab')),
  docker: lazy(() => import('../../sims/docker/DockerLab')),
  git: lazy(() => import('../../sims/git/GitLab')),
  'web-security': lazy(() => import('../../sims/security/SecurityLab')),
  terraform: lazy(() => import('../../sims/terraform/TerraformLab')),
  'incident-response': lazy(() => import('../../sims/incident/IncidentLab')),
  'ui-automation': lazy(() => import('../../sims/ui-tests/UiTestsLab')),
  'inference-serving': lazy(() => import('../../sims/inference/InferenceLab')),
  'ml-training': lazy(() => import('../../sims/ml/MlLab')),
};

export default function LabPage() {
  const { labId } = useParams();
  const lab = findLab(labId);
  if (!lab || (!lab.guide && !LAB_COMPONENTS[lab.id])) return <NotFoundPage />;
  return <LabView key={lab.id} lab={lab} />;
}

function LabView({ lab }: { lab: Lab }) {
  const { t } = useI18n();
  const update = useProgressUpdate();
  const Sim = lab.guide ? GuidedLab : LAB_COMPONENTS[lab.id]!;
  const progress = useProgress();
  const { hash } = useLocation();
  const enabled = hasCommandPractice(lab.id);
  const mode = enabled ? practiceMode(hash) : undefined;
  const saved = progress.labs[lab.id]?.practice;
  // Start with Watch but keep the original terminal reachable below it on a bare link.
  // Resume a saved workspace even if the learner has not earned the first task yet.
  const [newToLinux] = useState(() => lab.id === 'linux-server' &&
    !progress.labs[lab.id] && storage.get(STORAGE_KEYS.linux) === null);
  const walkthrough = newToLinux && !hash;
  const activeMode = walkthrough ? 'watch' : mode ?? 'full';
  useEffect(() => {
    if (enabled && (mode || hash === '#full')) {
      const nav = document.getElementById('command-modes');
      nav?.querySelector<HTMLElement>('[aria-current]')?.focus({ preventScroll: true });
      nav?.scrollIntoView?.({ block: 'start' });
    }
  }, [enabled, mode, hash]);
  const completed = progress.labs[lab.id]?.tasks ?? [];
  const completedAt = progress.labs[lab.id]?.completedAt;
  const [previousCompletion, setPreviousCompletion] = useState(completedAt);
  const retained = previousCompletion && previousCompletion === completedAt;
  const assessment = ASSESSMENTS.find(a => a.labId === lab.id || a.practiceLab === lab.id ||
    (a.id === lab.id && a.lessonIds?.includes(lab.prerequisites[0] ?? '')));
  const nextTask = lab.tasks.find((task) => !completed.includes(task.id));
  const crumbs = [
    { name: t('nav.home'), path: '/' },
    { name: t('nav.labs'), path: '/labs' },
    { name: lab.title, path: labPath(lab.id) },
  ];
  useDocumentHead({ title: pageTitle(lab.title, t('site.name')), description: lab.summary, path: labPath(lab.id), breadcrumbs: crumbs });
  useEffect(() => update((p) => visit(p, itemKey('lab', lab.id), new Date())), [lab.id, update]);

  return (
    <article className={lab.guide ? 'lab-page lab-page--guided' : 'lab-page'} data-testid="lab-page" data-lab={lab.id}>
      <PageHeader title={lab.title} eyebrow={`Interactive lab · ${findTopic(lab.topic)?.name ?? ''}`} crumbs={crumbs} intro={(enabled ? lab.intro.slice(0, 1) : lab.intro).map((p) => <p key={p}>{p}</p>)}>
        <div className="lesson__meta">
          <LevelBadge level={lab.level} />
          <Minutes minutes={lab.minutes} />
          <BookmarkButton itemKey={itemKey('lab', lab.id)} label={lab.title} />
        </div>
        {lab.guide && <GuidedScene id={lab.id} completed={lab.tasks.map(task => completed.includes(task.id))}/>}
      </PageHeader>
      {enabled && <nav id="command-modes" aria-label="Lab mode">
        <div className="cmd-nav">
          {Object.entries(MODES).map(([key, title]) => {
            const earned = (key === 'guided' || key === 'challenge') && saved?.includes(key);
            return <Link key={key} to={'#' + key} aria-current={activeMode === key ? 'page' : undefined}>
              {title}{earned && <span> ✓<span className="visually-hidden"> complete</span></span>}
            </Link>;
          })}
        </div>
        <p className="small muted">{walkthrough
          ? 'Start with Watch. Then choose Guided practice to type each command. The full lab below is a separate simulation.'
          : mode ? 'Browser simulation · Your practice is separate from the full lab.' :
          'New to the terminal? Watch an example, type it in Guided practice, then try a fresh Challenge from memory.'}</p>
      </nav>}
      {walkthrough && <Suspense fallback={<p>Loading the walkthrough…</p>}><LinuxWalkthrough /></Suspense>}
      {!mode && <div className="lab-notes">
        {walkthrough && <h2>Full lab</h2>}
        {enabled && <details>
          <summary>About the full lab</summary>
          {lab.intro.slice(1).map(p => <p key={p}>{p}</p>)}
        </details>}
        <p className="notice" role="note">
          {lab.guide ? 'Browser simulation · Your inputs stay on this device.' :
            'Everything here is a simulation running in your browser. No real cluster, server or account is used, and nothing you type leaves your device.'}
        </p>
        {lab.prerequisites.length > 0 && (
          <p>
            {lab.id === 'linux-server' ? 'Optional reading: ' : 'Read first: '}
            {lab.prerequisites.map((id, i) => {
              const l = findLesson(id)!;
              return (
                <span key={id}>
                  {i > 0 && ', '}
                  <Link to={lessonPath(l)}>{l.title}{getHomeLanguage() === 'te' && ' (English)'}</Link>
                </span>
              );
            })}
          </p>
        )}
      </div>}
      {!mode && <section className="next-step lab-onramp" aria-labelledby="lab-next-heading">
        <h2 id="lab-next-heading">{nextTask ? 'Your next lab task' : retained ? 'Lab tasks complete · saved progress' : 'Lab tasks complete'}</h2>
        {retained && <p>You earned these tasks in a previous run. {lab.id === 'linux-server'
          ? 'Each practice run starts with a nearly full disk and a failed API. Check the Server web-1 panel for its current state.'
          : 'You can practise again without losing credit.'}</p>}
        {nextTask && <p><strong>{nextTask.title}</strong> {nextTask.detail}</p>}
        {nextTask && !lab.guide && <p className="small">{enabled
          ? 'Enter commands in the terminal below. You can also try a starter action or reveal a task hint.'
          : 'Start with the one-click action to see how the lab responds. Use the task hints if you get stuck.'}</p>}
      </section>}
      <Suspense fallback={<p>Loading the simulation…</p>}>
        <LabResetScope onReset={clear => setPreviousCompletion(clear ? undefined : completedAt)}>
          <Sim lab={lab} mode={mode} />
        </LabResetScope>
        {!mode && assessment && <p><Link to={assessmentPath(assessment.id)}>Check your understanding · {assessment.title} ({assessment.count} questions)</Link></p>}
      </Suspense>
      {!mode && isLabComplete(progress, lab.id) && (
        <Suspense fallback={null}>
          <NextStudy item={itemKey('lab', lab.id)} recap={lab.summary} />
        </Suspense>
      )}
    </article>
  );
}
