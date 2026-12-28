import { commandPracticeFor } from '../data/commandLabs';
import { LessonDraftScope } from '../lib/DraftGroup';
import { PracticeDraft } from './PracticeDraft';
import { lazy } from '../lib/lazy';
import { useState, Suspense, useCallback, useEffect, type ComponentType, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { DiagramConfig } from '../engine';
import { DiagramViews } from '../engine/react/DiagramViews';
import type { LessonContent } from '../content/schema';
import { BookmarkButton, ExternalLink, LevelBadge, Minutes, PageHeader } from '../components/ui';
import { CodeBlock } from '../components/CodeBlock';
import { Checklist } from '../components/Checklist';
import { Quiz } from '../components/Quiz';
import { findTopic } from '../data/topics';
import { itemKey } from '../data/types';
import { useI18n } from '../i18n/useI18n';
import { getHomeLanguage } from '../i18n/preference';
import { findLesson, lessonPath } from '../lessons/registry';
import { finishedStudy, recordScore, SECTION_IDS } from '../platform/progress/model';
import { progressStore, useProgress } from '../platform/progress/store';
import { afterLesson } from '../data/lessonTarget';
import { NextPreview } from '../components/NextPreview';
import { LAB_INDEX } from '../data/labIndex';
import { InterviewPrep } from './InterviewPrep';
import { LastReviewed } from './LastReviewed';
import { LessonChecklist } from './LessonChecklist';
import { LessonSection } from './LessonSection';
import { SimulationNote } from './SimulationNote';
import { makeText, type TextFn } from './text';
import { useLessonProgress, useSeenOnce } from './useLessonProgress';
import { PILOT_LESSONS } from './beginner/pilots';
import type { Activity, CodeGuide } from './beginner/types';
import { LessonGuide } from './beginner/LessonGuide';
import { SetupPanel } from '../components/SetupPanel';
import { LessonTerms } from './beginner/LessonStart';
import { LessonIntro } from './beginner/LessonIntro';
import type { PanelModel } from './model';
import type { Evidence } from './beginner/CodeWorkspace';

const NextStudy = lazy(() => import('../components/StudyFlow').then(module => ({ default: module.NextStudy })));
// Resolve the workshop and its own simulation together. A Python lesson
// should never have to fetch the database, network or cluster simulators.
const guides = import.meta.glob<{ default: Activity | CodeGuide }>('./beginner/guides/*.ts');
const workshops = Object.fromEntries(PILOT_LESSONS.map(id => [id, lazy(async () => {
  const [{ Workshop }, { default: guide }] = await Promise.all([
    import('./beginner/Workshop'), guides[`./beginner/guides/${id}.ts`]!(),
  ]);
  return { default: (props: Omit<Parameters<typeof Workshop>[0], 'guide'>) => <Workshop {...props} guide={guide} /> };
})] as const));

const commandExercises = {
  commit: lazy(() => import('./CommitPractice')),
  join: lazy(() => import('./JoinPractice')),
};

const GuidedLesson = lazy(() => import('./beginner/GuidedLesson'));

const AssignmentBench = lazy(() => import('./AssignmentBench').then(m => ({ default: m.AssignmentBench })));

function AssignmentPractice(props: Omit<React.ComponentProps<typeof AssignmentBench>, 'open'>) {
  // Undefined until first use. Keep the scratch note when closing the panel.
  const [open, setOpen] = useState<boolean>();
  return <details className="lesson-deep-dive" onToggle={e => setOpen(e.currentTarget.open)}>
    <summary>Try a browser rehearsal first</summary>
    {open !== undefined && <Suspense fallback={<p role="status">Loading rehearsal…</p>}><AssignmentBench {...props} open={open} /></Suspense>}
  </details>;
}

function DeepDive({ children, label }: { children: ReactNode; label: string }) {
  return <details className="lesson-deep-dive"><summary>{label}</summary>{children}</details>;
}

/** Props every lesson's experiment and break-it panels receive. */
export interface PanelProps {
  checkpoint?: (broken: boolean, repaired: boolean) => ReactNode;
  text: TextFn;
  /** Call when the learner has meaningfully interacted (records progress). */
  onInteract: () => void;
}

export interface StandardLessonProps {
  models?: { experiment: PanelModel; breakIt: PanelModel };
  lessonId: string;
  content: LessonContent;
  diagram: DiagramConfig;
  /** Optional simple view for beginners (everyday picture of the same idea). */
  beginner?: DiagramConfig;
  Experiment: ComponentType<PanelProps>;
  BreakIt: ComponentType<PanelProps>;
  /** Optional guided activity shown after the experiment panel. */
  practice?: ReactNode;
}

/** The order of the lesson's parts, used for the table of contents. */
const TOC = [
  ['objectives', 'section.objectives'],
  ['problem', 'section.problem'],
  ['analogy', 'section.analogy'],
  ['diagram', 'section.diagram'],
  ['explanation', 'section.explanation'],
  ['experiment', 'section.experiment'],
  ['config', 'section.config'],
  ['mistakes', 'section.mistakes'],
  ['breakIt', 'section.breakIt'],
  ['troubleshooting', 'section.troubleshooting'],
  ['workplace', 'section.workplace'],
  ['interview', 'section.interview'],
  ['quiz', 'section.quiz'],
  ['assignment', 'section.assignment'],
  ['summary', 'section.summary'],
  ['references', 'section.references'],
] as const;

/**
 * The fixed lesson structure (see LESSON_SCHEMA.md). A lesson supplies
 * content, a diagram configuration and two panels; everything else is shared.
 */
export function StandardLesson(props: StandardLessonProps) {
  const [generation, restart] = useState(0);
  return <LessonBody key={props.lessonId + '/' + generation} {...props} onRestart={() => restart(n => n + 1)} />;
}

function LessonBody({ onRestart, lessonId, content, diagram, beginner, Experiment, BreakIt, practice, models }: StandardLessonProps & { onRestart: () => void }) {
  const { hash, key, state } = useLocation();
  const [entryKey] = useState(key);
  // A shared workshop link needs the same context as the lesson. In-page
  // navigation from "Start guided workshop" can jump straight to the controls.
  const directWorkshop = state !== 'resume' && key === entryKey && (hash === '#guided-practice' || hash === '#visual-practice');
  useEffect(() => {
    if (directWorkshop) {
      document.getElementById('lesson-intro')?.scrollIntoView();
      return;
    }
    const id = hash.slice(1);
    if (!id) return;
    const section = document.getElementById(id);
    const disclosure = section instanceof HTMLDetailsElement ? section : section?.querySelector<HTMLDetailsElement>(':scope > details');
    if (disclosure) disclosure.open = true;
    if (id === 'solo-pull-request' || id === 'command-practice') section?.focus({ preventScroll: true });
    if (id === 'setup' || id === 'assignment' || id === 'lesson-checklist') {
      disclosure?.querySelector<HTMLElement>(':scope > summary')?.focus({ preventScroll: true });
    }
    section?.scrollIntoView();
  }, [hash, lessonId, directWorkshop, key]);
  const { t } = useI18n();
  const entry = findLesson(lessonId)!;
  const topic = findTopic(entry.topic)!;
  const text = makeText(content.strings);
  const mark = useLessonProgress(lessonId);
  const progress = useProgress();
  const analogyRef = useSeenOnce(useCallback(() => mark('analogy'), [mark]));
  const explanationRef = useSeenOnce<HTMLDivElement>(useCallback(() => mark('explanation'), [mark]));
  const onDiagramDone = useCallback(() => mark('diagram'), [mark]);
  const Workshop = workshops[lessonId];
  const pilot = !!Workshop;
  const recordWorkshopProgress = (event: Evidence) => {
    if (event === 'see') mark('analogy');
    if (event === 'understand') mark('explanation');
    if (event === 'interact') mark('diagram');
    if (event === 'interact' || event === 'practise') mark('experiment');
    if (event === 'break' || event === 'fix') mark('breakIt');
  };
  const record = progress.lessons[lessonId];
  const passPercent = 80;
  const required = Math.ceil(content.quiz.length * passPercent / 100);
  const quizGoal = `Score at least ${passPercent}% (${required} of ${content.quiz.length} correct).`;
  const quizScore = progress.quizzes[`lesson-${lessonId}`];
  const complete = finishedStudy(progress, lessonId);
  const [alreadyComplete] = useState(complete);
  const commands = commandPracticeFor(lessonId);
  const Exercise = commands?.inline && commandExercises[commands.inline];
  const prerequisites = entry.prerequisites.map((id) => findLesson(id)!).filter(Boolean);
  const languageNote = getHomeLanguage() === 'te' ? ' (English)' : '';

  const guided = !pilot && hash === '#guided-practice';
  const remaining = SECTION_IDS.length - (record?.sections.length ?? 0);

  return (
    <article className="lesson" data-lesson-id={lessonId}>
      <PageHeader
        title={content.title}
        eyebrow={topic.name}
        crumbs={[
          { name: t('nav.home'), path: '/' },
          { name: t('nav.learn'), path: '/learn' },
          { name: topic.name, path: `/learn/${topic.id}` },
          { name: entry.title, path: lessonPath(entry) },
        ]}
      >
        {lessonId === 'how-browsers-render' && <p className="notice">New to web pages? <Link to="/career-paths/frontend#html-css">Write your first HTML and CSS</Link> before you follow the browser.</p>}
        <LessonIntro key={'intro-' + lessonId} intro={content.introduction} lessonId={lessonId} />
        {!guided && <div className="lesson-start">
          <Link className="btn btn--primary" to={pilot ? '#visual-practice' : '#guided-practice'}>Start guided workshop</Link>
          <span>8 short steps. Watch what happens, change one thing and fix a mistake.</span>
        </div>}
        <LessonTerms words={content.vocabulary} />
        <SetupPanel key={'setup-' + lessonId} kind="lesson" id={lessonId} content={content} />
        <div className="lesson__meta">
          <LevelBadge level={entry.level} />
          <Link to={`/help?lesson=${lessonId}`}>Ask about this lesson</Link>
          {commands && <Link to={Exercise ? '#command-practice' : '/labs/' + commands.id + '#guided'}>Type commands · {commands.action}</Link>}
          <Minutes minutes={entry.minutes} />
          <LastReviewed date={content._meta.lastReviewed} />
          <BookmarkButton itemKey={itemKey('lesson', lessonId)} label={entry.title} />
        </div>
        {prerequisites.length > 0 && <p className="small">Learn first{languageNote}: {prerequisites.map((pre, i) => <span key={pre.id}>{i > 0 && ', '}<Link to={lessonPath(pre)}>{pre.title}</Link></span>)}</p>}
        <PracticeDraft lessonId={lessonId} onRestart={onRestart} />
        <LessonChecklist record={record} complete={complete} quizGoal={quizGoal} />
      </PageHeader>
      {Exercise && commands && hash === '#command-practice' && (
        <section className="panel" id="command-practice" aria-labelledby="command-heading" tabIndex={-1}>
          <h2 id="command-heading">{commands.action}</h2>
          <p className="muted">Browser simulation · This exercise leaves your full lab untouched.</p>
          <Suspense fallback={<p role="status">Loading practice…</p>}>
            <Exercise onComplete={() => mark('experiment')} />
          </Suspense>
          <p><Link to={pilot ? '#visual-practice' : '#guided-practice'}>Continue with the workshop</Link></p>
          <Link to={'/labs/' + commands.id + '#guided'}>Later · {commands.id === 'git' ? 'Practise branching' : 'Practise indexing'}</Link>
        </section>
      )}
      {complete && alreadyComplete && !guided && hash !== '#quiz' && <Suspense fallback={null}>
        <NextStudy item={itemKey('lesson', lessonId)} recap={content.summary[0]!} />
      </Suspense>}
      {guided ? <Suspense fallback={<p role="status">Loading guided practice…</p>}>
        <LessonDraftScope lessonId={lessonId} area="guided-practice">
          <GuidedLesson key={lessonId} {...{ lessonId, content, diagram, beginner, Experiment, BreakIt, models }} focusOnStart={!directWorkshop} onProgress={recordWorkshopProgress} />
        </LessonDraftScope>
      </Suspense> : <>

      {Workshop ? (
        <Suspense fallback={<p role="status">Loading guided practice…</p>}>
          <LessonDraftScope lessonId={lessonId} area="visual-practice">
            <Workshop lessonId={lessonId} meaning={content.introduction.meaning} onProgress={recordWorkshopProgress} />
          </LessonDraftScope>
        </Suspense>
      ) : (
        <LessonDraftScope lessonId={lessonId} area="lesson-prediction">
          <LessonGuide lessonId={lessonId} content={content} experiment={models?.experiment} />
        </LessonDraftScope>
      )}

      <div className="lesson-reference">
        <h2>Go deeper at your own pace</h2>
        <p>New to this topic? Start with the workshop. Come back to the full lesson below when you want more detail or need help with the quiz.</p>
      </div>
      <details className="lesson-deep-dive lesson-deep-dive--contents">
        <summary>All lesson sections</summary>
        <nav className="lesson__toc" aria-label={`${content.title}: contents`}>
          <ol>
            {TOC.map(([id, key]) => (
              <li key={id}>
                <Link to={`#${id}`}>{t(key)}</Link>
              </li>
            ))}
          </ol>
        </nav>
      </details>

      <LessonSection fold id="objectives" heading={t('section.objectives')}>
        <ul className="lesson__points" data-testid="objectives">
          {content.objectives.map((o, i) => <li key={i}>{o}</li>)}
        </ul>
        <div className="prereqs" data-testid="prerequisites">
          <h3>{t('meta.prerequisites')}{languageNote}</h3>
          {prerequisites.length ? (
            <ul>
              {prerequisites.map((p) => (
                <li key={p.id}>
                  <Link to={lessonPath(p)}>{p.title}</Link>
                  {finishedStudy(progress, p.id) && <span className="muted"> — {t('status.completed')}</span>}
                </li>
              ))}
            </ul>
          ) : (
            <p>{t('meta.noPrerequisites')}</p>
          )}
        </div>
      </LessonSection>

      <LessonSection fold id="problem" heading={t('section.problem')}>
        {content.problem.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
      </LessonSection>

      <LessonSection
        id="analogy"
        heading={t('section.analogy')}
        ref={analogyRef}
      >
        {content.analogy.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
      </LessonSection>

      <LessonSection id="diagram" heading={t('section.diagram')}>
        <LessonDraftScope lessonId={lessonId} area="diagram">
          <DiagramViews technical={diagram} beginner={beginner} strings={content.strings} title={content.title} onFinished={onDiagramDone} />
        </LessonDraftScope>
        <SimulationNote />
      </LessonSection>

      <LessonSection
        id="explanation"
        heading={t('section.explanation')}
      >
        <DeepDive label="Open the technical explanation">
          <div ref={explanationRef}>
          {content.explanation.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
          {content.explanation.points && (
            <ul className="lesson__points">
              {content.explanation.points.map((p, i) => <li key={i}>{p}</li>)}
            </ul>
          )}
          </div>
        </DeepDive>
      </LessonSection>

      <LessonSection id="experiment" heading={t('section.experiment')}>
        <p>{content.experiment.intro}</p>
        <div className="panel" data-testid="experiment">
          <LessonDraftScope lessonId={lessonId} area="experiment">
            <Experiment text={text} onInteract={() => mark('experiment')} />
          </LessonDraftScope>
        </div>
        <SimulationNote />
        {practice && <LessonDraftScope lessonId={lessonId} area="practice"><div id="practice">{practice}</div></LessonDraftScope>}
      </LessonSection>

      <LessonSection id="config" heading={t('section.config')}>
        <DeepDive label="Show configuration and commands">
          <p><Link to="#setup">{t('setup.back')}</Link></p>
          <p>{content.config.intro}</p>
          {content.config.examples.map((e, i) => (
            <div key={i} className="config-example">
              {e.title.trim() && <h3>{e.title}</h3>}
              <CodeBlock code={e.code} language={e.language} />
              <p>{e.explanation}</p>
            </div>
          ))}
        </DeepDive>
      </LessonSection>

      <LessonSection fold id="mistakes" heading={t('section.mistakes')}>
        <ul className="mistakes" data-testid="mistakes">
          {content.mistakes.map((m, i) => (
            <li key={i}>
              <p className="mistakes__wrong"><strong>Mistake:</strong> {m.mistake}</p>
              <p className="mistakes__fix"><strong>Instead:</strong> {m.fix}</p>
            </li>
          ))}
        </ul>
      </LessonSection>

      <LessonSection id="breakIt" heading={t('section.breakIt')}>
        <p>{content.breakIt.intro}</p>
        <div className="panel" data-testid="break-it">
          <LessonDraftScope lessonId={lessonId} area="breakIt">
            <BreakIt text={text} onInteract={() => mark('breakIt')} />
          </LessonDraftScope>
        </div>
        <SimulationNote />
      </LessonSection>

      <LessonSection id="troubleshooting" heading={t('section.troubleshooting')}>
        <DeepDive label="Show symptoms, causes and fixes">
          <div className="table-wrap">
            <table className="troubleshooting-table" data-testid="troubleshooting">
              <thead>
                <tr>
                  <th scope="col">Symptom</th>
                  <th scope="col">Likely cause</th>
                  <th scope="col">How to check</th>
                  <th scope="col">Fix</th>
                </tr>
              </thead>
              <tbody>
                {content.troubleshooting.map((row, i) => (
                  <tr key={i}>
                    <th scope="row">{row.symptom}</th>
                    <td data-label="Likely cause">{row.cause}</td>
                    <td data-label="How to check">{row.check}</td>
                    <td data-label="Fix">{row.fix}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DeepDive>
      </LessonSection>

      <LessonSection fold id="workplace" heading={t('section.workplace')}>
        {content.workplace.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
      </LessonSection>

      <LessonSection id="interview" heading={t('section.interview')}>
        <DeepDive label="Show interview questions">
          <InterviewPrep items={content.interview} intro={t('interview.intro')} onOpen={() => mark('interview')} />
        </DeepDive>
      </LessonSection>

      <LessonSection id="quiz" heading={t('section.quiz')}>
        <p>Answer every question, then check. {quizGoal} Your best score is saved in this browser.</p>
        {!complete && !record?.sections.includes('quiz') && <p>{record?.workshopPassed
          ? 'You finished the workshop. Passing this quiz completes the lesson.'
          : <>The quiz is one part of this lesson. Also finish the guided workshop or the other {SECTION_IDS.length - 1} parts on the <Link to="#lesson-checklist">full lesson checklist</Link>.</>}</p>}
        {quizScore && <p className="small" data-testid="lesson-quiz-history">Best score {quizScore.best} out of {quizScore.total} · {quizScore.attempts} {quizScore.attempts === 1 ? 'attempt' : 'attempts'}</p>}
        <LessonDraftScope lessonId={lessonId} area="quiz">
          <Quiz
            questions={content.quiz}
            requiredScore={required}
            previouslyPassed={record?.sections.includes('quiz') ?? false}
            onGraded={(r) => {
              progressStore.update((p) => recordScore(p, `lesson-${lessonId}`, r.score, r.total, new Date()));
              if (r.score >= required) mark('quiz');
            }}
          />
        </LessonDraftScope>
        {complete && (!alreadyComplete || hash === '#quiz') && <Suspense fallback={null}><NextStudy item={itemKey('lesson', lessonId)} recap={content.summary[0]!} /></Suspense>}
        {!complete && record?.sections.includes('quiz') && (
          <p className="notice" data-testid="lesson-quiz-next">
            <strong>You passed the quiz.</strong> To complete the lesson, <Link to={pilot ? '#visual-practice' : '#guided-practice'}>finish the workshop</Link>
            {' '}or <Link to="#lesson-checklist">review the checklist</Link> and finish {remaining === 1 ? 'the last part' : `the remaining ${remaining} parts`}.
          </p>
        )}
      </LessonSection>

      <LessonSection id="assignment" heading={t('section.assignment')}>
        {LAB_INDEX.filter(lab => (lab.guided && lab.prerequisites.includes(lessonId)) || (topic.domain === 'computer-science' && lab.topic === entry.topic)).map(lab =>
          <p key={lab.id}>Guided practice · <Link to={lab.url}>{lab.title}</Link></p>)}
        <p>{content.assignment.task}</p>
        {lessonId === 'git-pull-requests' && <p><Link to="#solo-pull-request">{text('solo.title')}</Link></p>}
        <AssignmentPractice Experiment={Experiment} text={text} intro={content.experiment.intro} />
        <ol>
          {content.assignment.steps.map((s, i) => <li key={i}>{s}</li>)}
        </ol>
        <h3>You are done when</h3>
        <Checklist listId={`lesson-${lessonId}-assignment`} items={content.assignment.doneWhen.map((text, i) => ({ id: `criterion-${i + 1}`, text }))} label="Assignment checks completed" testId="lesson-assignment-checklist" />
      </LessonSection>

      <LessonSection fold id="summary" heading={t('section.summary')}>
        <ul className="lesson__points">
          {content.summary.map((s, i) => <li key={i}>{s}</li>)}
        </ul>
        <h3>Simplified here vs real systems</h3>
        <div className="table-wrap">
          <table className="simplifications" data-testid="simplifications">
            <thead>
              <tr>
                <th scope="col">{t('lesson.simplified')}</th>
                <th scope="col">{t('lesson.reality')}</th>
              </tr>
            </thead>
            <tbody>
              {content.simplifications.map((s, i) => (
                <tr key={i}>
                  <td data-label={t('lesson.simplified')}>{s.simplified}</td>
                  <td data-label={t('lesson.reality')}>{s.reality}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </LessonSection>

      <LessonSection fold id="references" heading={t('section.references')}>
        <ul data-testid="references">
          {content.references.map((r) => (
            <li key={r.url}>
              <ExternalLink href={r.url}>{r.title}</ExternalLink>
            </li>
          ))}
        </ul>
        <p className="muted">
          Written using the sources above. External expert review is pending.
        </p>
      </LessonSection>

      {/* Direct visitors can preview the next lesson without loading all career roadmaps. */}
      {!complete && (progress.careerPath || progress.studyPath || progress.studyTopic
        ? <Suspense fallback={null}><NextStudy item={itemKey('lesson', lessonId)} /></Suspense>
        : <NextPreview next={afterLesson(entry, progress)} />)}
      </>}
    </article>
  );
}
