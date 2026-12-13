import { lazy, useState, Suspense, useCallback, useEffect, type ComponentType, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { DiagramConfig } from '../engine';
import { DiagramViews } from '../engine/react/DiagramViews';
import type { LessonContent } from '../content/schema';
import { BookmarkButton, ExternalLink, LevelBadge, Minutes, PageHeader, ProgressBar } from '../components/ui';
import { CodeBlock } from '../components/CodeBlock';
import { Checklist } from '../components/Checklist';
import { Quiz } from '../components/Quiz';
import { findTopic } from '../data/topics';
import { itemKey } from '../data/types';
import { useI18n } from '../i18n/useI18n';
import { findLesson, lessonPath } from '../lessons/registry';
import { finishedStudy, isLessonComplete, lessonRatio, recordScore, SECTION_IDS } from '../platform/progress/model';
import { progressStore, useProgress } from '../platform/progress/store';
import { orderedTopicLessons } from '../data/sequence';
import { LABS, labPath } from '../data/labs';
import { InterviewPrep } from './InterviewPrep';
import { LastReviewed } from './LastReviewed';
import { LessonSection } from './LessonSection';
import { SimulationNote } from './SimulationNote';
import { makeText, type TextFn } from './text';
import { useLessonProgress, useSeenOnce } from './useLessonProgress';
import { hasWorkshop } from './beginner/pilots';
import { LessonGuide } from './beginner/LessonGuide';
import { LessonIntro } from './beginner/LessonIntro';
import type { PanelModel } from './model';
import type { Evidence } from './beginner/CodeWorkspace';

const NextStudy = lazy(() => import('../components/StudyFlow').then(module => ({ default: module.NextStudy })));
const Workshop = lazy(() => import('./beginner/Workshop').then((module) => ({ default: module.Workshop })));

const GuidedLesson = lazy(() => import('./beginner/GuidedLesson'));

const AssignmentBench = lazy(() => import('./AssignmentBench').then(m => ({ default: m.AssignmentBench })));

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
export function StandardLesson({ lessonId, content, diagram, beginner, Experiment, BreakIt, practice, models }: StandardLessonProps) {
  const { hash, key } = useLocation();
  const [entryKey] = useState(key);
  // A shared workshop link needs the same context as the lesson. In-page
  // navigation from "Start guided workshop" can jump straight to the controls.
  const directWorkshop = key === entryKey && (hash === '#guided-practice' || hash === '#visual-practice');
  useEffect(() => {
    if (directWorkshop) {
      document.getElementById('lesson-intro')?.scrollIntoView();
      return;
    }
    const id = hash.slice(1);
    if (!id) return;
    const section = document.getElementById(id);
    const disclosure = section?.querySelector<HTMLDetailsElement>(':scope > details') ?? (section instanceof HTMLDetailsElement ? section : undefined);
    if (disclosure) disclosure.open = true;
    section?.scrollIntoView();
  }, [hash, lessonId, directWorkshop]);
  const { t } = useI18n();
  const entry = findLesson(lessonId)!;
  const topic = findTopic(entry.topic)!;
  const text = makeText(content.strings);
  const mark = useLessonProgress(lessonId);
  const progress = useProgress();
  const analogyRef = useSeenOnce(useCallback(() => mark('analogy'), [mark]));
  const explanationRef = useSeenOnce<HTMLDivElement>(useCallback(() => mark('explanation'), [mark]));
  const onDiagramDone = useCallback(() => mark('diagram'), [mark]);
  const pilot = hasWorkshop(lessonId);
  const recordWorkshopProgress = (event: Evidence) => {
    if (event === 'see') mark('analogy');
    if (event === 'understand') mark('explanation');
    if (event === 'interact') mark('diagram');
    if (event === 'interact' || event === 'practise') mark('experiment');
    if (event === 'break' || event === 'fix') mark('breakIt');
  };
  const ratio = lessonRatio(progress, lessonId);
  const done = Math.round(ratio * SECTION_IDS.length);
  const quizScore = progress.quizzes[`lesson-${lessonId}`];
  const complete = finishedStudy(progress, lessonId);
  const [alreadyComplete] = useState(complete);
  const sequence = orderedTopicLessons(entry.topic);
  const next = sequence[sequence.findIndex(l => l.id === lessonId) + 1];
  const practiceLab = next ? undefined : LABS.find((l) => l.prerequisites.includes(lessonId));
  const prerequisites = entry.prerequisites.map((id) => findLesson(id)!).filter(Boolean);

  const guided = !pilot && hash === '#guided-practice';
  const remaining = SECTION_IDS.filter(id => !progress.lessons[lessonId]?.sections.includes(id));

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
        <LessonIntro key={lessonId} intro={content.introduction} lessonId={lessonId} />
        <div className="lesson__meta">
          <LevelBadge level={entry.level} />
          <Link to={`/help?lesson=${lessonId}`}>Ask about this lesson</Link>
          <Minutes minutes={entry.minutes} />
          <LastReviewed date={content._meta.lastReviewed} />
          <BookmarkButton itemKey={itemKey('lesson', lessonId)} label={entry.title} />
        </div>
        {prerequisites.length > 0 && <p className="small">Learn first: {prerequisites.map((pre, i) => <span key={pre.id}>{i > 0 && ', '}<Link to={lessonPath(pre)}>{pre.title}</Link></span>)}</p>}
        <details className="lesson-deep-dive study-record">
          <summary>{complete ? 'Lesson complete · Review all sections' : 'Full lesson checklist'}</summary>
          <div data-testid="lesson-progress-bar">
          <ProgressBar
            value={ratio}
            label={t('lesson.progress', { done, total: SECTION_IDS.length })}
            text={isLessonComplete(progress, lessonId) ? t('lesson.sectionsComplete') : t('lesson.progress', { done, total: SECTION_IDS.length })}
          />
        </div>
          {remaining.length > 0 && <div><strong>{complete ? 'Optional sections to review' : 'Parts left to complete'} ({remaining.length})</strong>
            <ul>{remaining.map(id => <li key={id}><Link to={'#' + id}>{t(TOC.find(([section]) => section === id)![1])}</Link></li>)}</ul>
          </div>}
        </details>
      </PageHeader>
      {complete && alreadyComplete && !guided && hash !== '#quiz' && <Suspense fallback={null}>
        <NextStudy item={itemKey('lesson', lessonId)} recap={content.summary[0]!} />
      </Suspense>}
      {guided ? <Suspense fallback={<p role="status">Loading guided practice…</p>}>
        <GuidedLesson key={lessonId} {...{ lessonId, content, diagram, beginner, Experiment, BreakIt, models }} focusOnStart={!directWorkshop} onProgress={recordWorkshopProgress} />
      </Suspense> : <>

      {pilot ? (
        <Suspense fallback={<p role="status">Loading guided practice…</p>}>
          <Workshop lessonId={lessonId} meaning={content.introduction.meaning} onProgress={recordWorkshopProgress} />
        </Suspense>
      ) : <LessonGuide lessonId={lessonId} content={content} />}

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
                <a href={`#${id}`}>{t(key)}</a>
              </li>
            ))}
          </ol>
        </nav>
      </details>

      <LessonSection id="objectives" heading={t('section.objectives')}>
        <ul className="lesson__points" data-testid="objectives">
          {content.objectives.map((o, i) => <li key={i}>{o}</li>)}
        </ul>
        <div className="prereqs" data-testid="prerequisites">
          <h3>{t('meta.prerequisites')}</h3>
          {prerequisites.length ? (
            <ul>
              {prerequisites.map((p) => (
                <li key={p.id}>
                  <Link to={lessonPath(p)}>{p.title}</Link>
                  {isLessonComplete(progress, p.id) && <span className="muted"> — {t('status.completed')}</span>}
                </li>
              ))}
            </ul>
          ) : (
            <p>{t('meta.noPrerequisites')}</p>
          )}
        </div>
      </LessonSection>

      <LessonSection id="problem" heading={t('section.problem')}>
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
        <DiagramViews technical={diagram} beginner={beginner} strings={content.strings} title={content.title} onFinished={onDiagramDone} />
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
          <Experiment text={text} onInteract={() => mark('experiment')} />
        </div>
        <SimulationNote />
        {practice}
      </LessonSection>

      <LessonSection id="config" heading={t('section.config')}>
        <DeepDive label="Show configuration and commands">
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

      <LessonSection id="mistakes" heading={t('section.mistakes')}>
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
          <BreakIt text={text} onInteract={() => mark('breakIt')} />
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

      <LessonSection id="workplace" heading={t('section.workplace')}>
        {content.workplace.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
      </LessonSection>

      <LessonSection id="interview" heading={t('section.interview')}>
        <DeepDive label="Show interview questions">
          <InterviewPrep items={content.interview} intro={t('interview.intro')} onOpen={() => mark('interview')} />
        </DeepDive>
      </LessonSection>

      <LessonSection id="quiz" heading={t('section.quiz')}>
        <p>Answer every question, then check. Your best score is saved in this browser. The quiz part counts as done when you score at least 80%.</p>
        {quizScore && <p className="small" data-testid="lesson-quiz-history">Best score {quizScore.best} out of {quizScore.total} · {quizScore.attempts} {quizScore.attempts === 1 ? 'attempt' : 'attempts'}</p>}
        <Quiz
          questions={content.quiz}
          onGraded={(r) => {
            progressStore.update((p) => recordScore(p, `lesson-${lessonId}`, r.score, r.total, new Date()));
            if (r.score / r.total >= 0.8) mark('quiz');
          }}
        />
        {complete && (!alreadyComplete || hash === '#quiz') && <Suspense fallback={null}><NextStudy item={itemKey('lesson', lessonId)} recap={content.summary[0]!} /></Suspense>}
        {!complete && progress.lessons[lessonId]?.sections.includes('quiz') && <p>You passed the quiz. <Link to={pilot ? '#visual-practice' : '#guided-practice'}>Finish the workshop</Link> or use the full lesson checklist to complete this lesson.</p>}
      </LessonSection>

      <LessonSection id="assignment" heading={t('section.assignment')}>
        {LABS.filter(lab => lab.guide && lab.prerequisites.includes(lessonId)).map(lab =>
          <p key={lab.id}>Guided practice · <Link to={labPath(lab.id)}>{lab.title}</Link></p>)}
        <p>{content.assignment.task}</p>
        <Suspense fallback={null}><AssignmentBench Experiment={Experiment} text={text} intro={content.experiment.intro} /></Suspense>
        <ol>
          {content.assignment.steps.map((s, i) => <li key={i}>{s}</li>)}
        </ol>
        <h3>You are done when</h3>
        <Checklist listId={`lesson-${lessonId}-assignment`} items={content.assignment.doneWhen.map((text, i) => ({ id: `criterion-${i + 1}`, text }))} label="Assignment checks completed" testId="lesson-assignment-checklist" />
      </LessonSection>

      <LessonSection id="summary" heading={t('section.summary')}>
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

      <LessonSection id="references" heading={t('section.references')}>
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

      {!complete && (next ? (
        <aside className="next-lesson" aria-labelledby="next-heading" data-testid="next-lesson">
          <h2 id="next-heading">{t('section.next')}</h2>
          <p>
            <Link to={lessonPath(next)} className="btn btn--primary">
              {next.title} →
            </Link>
          </p>
          <p className="muted">{next.summary}</p>
        </aside>
      ) : (
        // The last lesson in the sequence still gets a next step (QA TV-018): practise it, or choose a path.
        <aside className="next-lesson" aria-labelledby="next-heading" data-testid="next-lesson">
          <h2 id="next-heading">{t('section.next')}</h2>
          <p>This is the last lesson in the current sequence.</p>
          <p>
            {practiceLab ? (
              <Link to={labPath(practiceLab.id)} className="btn btn--primary">
                Practise it: {practiceLab.title} →
              </Link>
            ) : (
              <Link to="/labs" className="btn btn--primary">
                Practise in a lab →
              </Link>
            )}{' '}
            <Link to="/career-paths" className="btn">
              Choose a career path
            </Link>
          </p>
        </aside>
      ))}
      </>}
    </article>
  );
}
