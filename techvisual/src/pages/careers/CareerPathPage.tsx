import { useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { BookmarkButton, LevelBadge, PageHeader, PlannedBadge } from '../../components/ui';
import { CAREER_PATHS, findPath, pathSkills, type CareerPath } from '../../data/careers';
import { STUDY_LINKS, findStudyLink } from '../../data/studyLinks';
import { ASSESSMENTS, assessmentPath } from '../../data/assessments';
import { coverageText, isItemDone, learnerSkillStatuses, skillCoverage } from '../../data/completion';
import { introductions } from '../../data/firstSteps';
import { guidedRoadmap } from '../../data/guidedRoadmaps';
import { pathCriteria } from '../../data/pathCriteria';
import { duration, studySequence } from '../../data/journey';
import { nextSkillResource, pathStudy } from '../../data/nextStudy';
import { LESSON_SEQUENCE } from '../../data/sequence';
import { findSkill, SKILLS } from '../../data/skills';
import { itemKey } from '../../data/types';
import { useI18n } from '../../i18n/useI18n';
import { useDocumentHead } from '../../lib/useDocumentHead';
import { setCareerPath, startRoadmap } from '../../platform/progress/model';
import { useProgress, useProgressUpdate } from '../../platform/progress/store';
import { learningOrder, recommendNext, type SkillStatus } from '../../platform/roadmap/roadmap';
import { pageTitle } from '../../seo/meta';
import NotFoundPage from '../NotFoundPage';
import { EngineeringLinks, PathEstimate } from './EngineeringLinks';
import { GuidedRoadmap } from './GuidedRoadmap';
import { ChecklistBadge, RoadmapBackground, RoadmapSources, TryTheJob } from './RoadmapDetails';

const STATUS_TEXT: Record<SkillStatus, string> = {
  done: 'Linked activities complete',
  inProgress: 'In progress',
  available: 'Ready to start',
  locked: 'Finish the skills before it first',
  planned: 'Planned: no material yet',
};

export default function CareerPathPage() {
  const { pathId } = useParams();
  const path = findPath(pathId);
  if (!path) return <NotFoundPage />;
  return <PathView key={path.id} path={path} />;
}

function PathView({ path }: { path: CareerPath }) {
  const { t } = useI18n();
  const progress = useProgress();
  const update = useProgressUpdate();
  const statuses = learnerSkillStatuses(progress);
  const published = new Set(STUDY_LINKS.map((d) => d.key as string));
  const crumbs = [
    { name: t('nav.home'), path: '/' },
    { name: t('nav.careerPaths'), path: '/career-paths' },
    { name: path.title, path: `/career-paths/${path.id}` },
  ];
  useDocumentHead({
    title: pageTitle(`${path.title} roadmap`, t('site.name')),
    description: `${path.summary} Free roadmap with skills in order, tools, projects and interview preparation.`,
    path: `/career-paths/${path.id}`,
    breadcrumbs: crumbs,
    // Draft paths are mostly planned material: keep them out of search results until they have substance.
    noindex: !path.focus,
  });
  const guide = guidedRoadmap(path.id);
  const resources = new Set(guide?.steps.flatMap(step => step.resources));
  const courseSummary = path.course && [
    `${studySequence(path.id).length} lessons`,
    ...['lab', 'project', 'assessment'].map(kind => {
      const count = [...resources].filter(key => key.startsWith(kind + ':')).length;
      return count ? `${count} ${kind}${count === 1 ? '' : 's'}` : '';
    }),
  ].filter(Boolean).join(' · ');
  const pathAssessment = ASSESSMENTS.find((a) => a.pathId === path.id);
  const allSkills = pathSkills(path);
  const coverage = skillCoverage(allSkills);
  const doneSkills = allSkills.filter((s) => statuses[s]?.status === 'done').length;
  const chosen = progress.careerPath === path.id;
  const criteria = pathCriteria(path, progress);
  const met = criteria.filter(c => c.met).length;
  const study = guide && pathStudy(path, progress);
  const stepsDone = study && !study.plan.current;
  // Only suggest independent skill practice once the guided checklist is finished.
  const extraId = study?.plan.current ? undefined : recommendNext(learningOrder(SKILLS, allSkills), statuses);
  const extraSkill = extraId && findSkill(extraId);
  const suggestion = study?.next ?? (extraSkill && nextSkillResource(extraSkill.id, progress));
  const complete = stepsDone && criteria.length > 0 && met === criteria.length;
  const begin = () => update(p => startRoadmap(p, path.id));
  const required = new Set(criteria.flatMap(c => c.items.map(item => item.key)));
  const location = useLocation();
  useEffect(() => {
    // The router does not open closed sections for a link into them.
    const target = location.hash.length > 1 && !location.hash.startsWith('#milestone-')
      ? document.getElementById(location.hash.slice(1)) : null;
    if (!target) return;
    for (let el: Element | null = target; el; el = el.parentElement) if (el instanceof HTMLDetailsElement) el.open = true;
    target.scrollIntoView({ block: 'start' });
  }, [location]);

  const stages: [string, string[]][] = [
    ['Foundations', path.foundations],
    ['Beginner', path.beginner],
    ['Intermediate', path.intermediate],
    ['Advanced', path.advanced],
  ];

  return (
    <article className="career-path" data-testid="career-path" data-path-id={path.id}>
      <PageHeader title={path.title} eyebrow={path.course ? 'Computer Science course' : path.focus ? 'Career path' : 'Career path · early draft'} crumbs={crumbs} intro={<p>{introductions[path.id]!.work}</p>}>
        <div className="lesson__meta">
          {courseSummary && <span className="meta-chip">{courseSummary}</span>}
          {study && <span className="meta-chip" data-testid="path-overview">
            {study.plan.topics.length} steps · about {duration(study.plan.minutes)}
          </span>}
          <button type="button" className="btn" onClick={() => update((p) => setCareerPath(p, chosen ? undefined : path.id))} aria-pressed={chosen} data-testid="follow-path">
            {chosen ? 'Following this path (stop)' : 'Follow this path'}
          </button>
          <BookmarkButton itemKey={itemKey('path', path.id)} label={path.title} />
        </div>
      </PageHeader>

      {complete && (
        <section className="path-success" role="status" data-testid="path-complete">
          <h2>✓ Path complete</h2>
          <p>You finished every {path.title} step and met all {met} criteria. Your record is saved in this browser.</p>
          <Link to="#portfolio-heading">Plan your portfolio</Link>
        </section>
      )}

      {!path.focus && (
        <p className="notice" role="note" data-testid="draft-path-note">
          This path is an early draft. Its roadmap is real, but most of its skills do not have TechVisual lessons yet. Planned skills are marked.
        </p>
      )}

      {guide && study && <GuidedRoadmap study={study} roadmap={guide} required={required} />}

      {path.id === 'data-scientist' && <p><Link to="/learn/data-science">Browse Data Science lessons and practice</Link></p>}
      {path.course && <p><Link to={`/learn/${path.id}`}>Browse all {path.title} lessons</Link></p>}
      <details className="path-more" id="more" data-testid="path-more">
        <summary>
          <span>More about this path</span>
          <small>{path.course ? 'What you will learn, how completion works, projects and sources' : 'The job, how completion works, tools, portfolio, interviews and sources'}</small>
        </summary>
      <section aria-labelledby="progress-heading">
        <h2 id="progress-heading">How progress works</h2>
        <p>
          {progress.studyPath === path.id && !chosen && <strong>You’re studying this path. </strong>}
          Progress saves as you learn. <strong>Follow</strong> sets your main path in My Learning. <strong>Bookmark</strong> saves a link for later.
        </p>
        <p>
          Steps update as you finish activities. Tick the box yourself for independent practice.
          {criteria.length > 0 && <> <Link to="#completion-heading">What counts toward finishing this path? ({met} of {criteria.length} checks passed)</Link></>}
        </p>
      </section>
      <TryTheJob path={path}/>
      {guide && study && <RoadmapBackground path={path} plan={study.plan} roadmap={guide}/>}
      <section aria-labelledby="intro-heading">
        <h2 id="intro-heading">{path.course ? 'What you will learn' : 'What this job is'}</h2>
        <p>{path.summary}</p>
        {path.intro.map((p, i) => <p key={i}>{p}</p>)}
        <p><strong>Who it suits:</strong> {path.whoFor}</p>
        {path.dayToDay.length > 0 && (
          <>
            <h3>{path.course ? 'Where you can use it' : 'A typical week'}</h3>
            <ul>{path.dayToDay.map((d) => <li key={d}>{d}</li>)}</ul>
          </>
        )}
      </section>

      <p className="small muted">
        <span className="meta-chip" data-testid="path-coverage">
          {coverageText(coverage)}{!path.course && ` · ${doneSkills} resource list${doneSkills === 1 ? '' : 's'} completed`}
        </span>
        {!path.course && ' Each resource list groups activities for one skill. The roadmap above tracks your steps separately.'}
      </p>
      <details className="career-skill-map">
        <summary>Detailed skill map</summary>
        {suggestion && (
          <section className="next-step" aria-labelledby="next-skill-heading" data-testid="next-skill">
            <h3 id="next-skill-heading">{extraSkill ? 'Optional practice from the skill map' : 'Suggested resource for your current step'}</h3>
            {extraSkill ? <p><strong>{extraSkill.name}</strong> — {extraSkill.summary}</p>
              : study && <p>Step {study.index + 1} · {study.topic.title}</p>}
            <p>
              <Link to={suggestion.url} onClick={extraSkill ? undefined : begin} className="btn btn--primary" data-testid="next-resource">
                {extraSkill ? 'Practise' : study?.plan.percent ? 'Continue' : 'Start'}: {suggestion.title} →
              </Link>
            </p>
          </section>
        )}

        <section aria-labelledby="roadmap-heading">
          <h3 id="roadmap-heading">Skills and prerequisites</h3>
          <p className="muted">Use the checklist above for your learning order. The skill map groups the material and links to the prerequisites for each skill.</p>
          {stages.map(([name, ids]) => (
            <div key={name} className="roadmap-stage">
              <h4>{name}</h4>
              <ol className="roadmap" data-testid={`stage-${name.toLowerCase()}`}>
                {ids.map((id) => {
                  const skill = findSkill(id)!;
                  const st = statuses[id]!;
                  const resources = skill.resources.filter((r) => published.has(r));
                  return (
                    <li key={id} className={`skill skill--${st.status}`} data-skill={id} data-status={st.status}>
                      <div className="skill__head">
                        <span className="skill__name">{skill.name}</span>
                        <LevelBadge level={skill.level} />
                        {st.status === 'planned' ? <PlannedBadge /> : <span className={`badge badge--status-${st.status}`}>{STATUS_TEXT[st.status]}</span>}
                      </div>
                      <p className="skill__summary">{skill.summary}</p>
                      {skill.prerequisites.length > 0 && (
                        <div className="skill__prereq">
                          <strong>Learn first</strong>
                          <ul className="link-list">{skill.prerequisites.map((id) => {
                            const prerequisite = findSkill(id)!;
                            const lessonId = LESSON_SEQUENCE.find((id) => prerequisite.resources.includes(`lesson:${id}`));
                            const resource = lessonId
                              ? findStudyLink(`lesson:${lessonId}`)
                              : prerequisite.resources.map(findStudyLink).find((doc) => doc?.kind === 'lab');
                            return <li key={id}>{resource ? <Link to={resource.url}>{prerequisite.name}</Link> : prerequisite.name}</li>;
                          })}</ul>
                        </div>
                      )}
                      {resources.length > 0 && (
                        <ul className="skill__resources">
                          {resources.map((r) => {
                            const d = findStudyLink(r)!;
                            const done = isItemDone(progress, r);
                            return (
                              <li key={r}>
                                <span className="badge badge--kind">{t(`kind.${d.kind}`)}</span> <Link to={d.url}>{d.title}</Link>
                                {done && <span className="muted"> — done</span>}
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </section>
      </details>

      <section aria-labelledby="tools-heading">
        <h2 id="tools-heading">Industry tools and technologies</h2>
        <p>These are examples you may encounter at work. Some need separate training outside TechVisual. The roadmap links to the activities available here.</p>
        <ul className="chip-list">{path.tools.map((x) => <li key={x}>{x}</li>)}</ul>
      </section>

      {study && <ChecklistBadge path={path} plan={study.plan}/>}
      {criteria.length > 0 && (
        <section aria-labelledby="completion-heading">
          <h2 id="completion-heading">Completion criteria</h2>
          <PathEstimate path={path}/>
          <p>Finish every roadmap step and meet these criteria to complete the path. Project and workplace checklists record your own practice. Checking a step alone won’t pass a quiz, lab or assessment.</p>
          <ul className="path-criteria" data-testid="path-criteria">
            {criteria.map(({ text, met, items }) => (
              <li key={text} data-met={met}>
                <span className={met ? 'badge badge--status-done' : 'badge'}>{met ? '✓ Met' : 'To do'}</span>
                <div>
                  {text}
                  <details>
                    <summary>{items.filter(item => item.done).length} of {items.length} activities complete</summary>
                    <ul className="link-list">
                      {items.map(({ key, done }) => {
                        const resource = findStudyLink(key)!;
                        return <li key={key}>
                          <span className={done ? 'ok-text' : 'muted'}>{done ? '✓ Met' : 'To do'}</span>
                          {' · '}<Link to={resource.url} onClick={begin}>{resource.title}</Link>
                        </li>;
                      })}
                    </ul>
                  </details>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <EngineeringLinks id={path.id}/>

      {path.portfolio.length > 0 && (
        <section aria-labelledby="portfolio-heading">
          <h2 id="portfolio-heading">Portfolio recommendations</h2>
          <ul>{path.portfolio.map((c) => <li key={c}>{c}</li>)}</ul>
        </section>
      )}

      <section aria-labelledby="prepare-heading">
        <h2 id="prepare-heading">Prepare for interviews</h2>
        <p>
          {findStudyLink('interview:' + path.id) ? <Link to={`/interviews/${path.id}`}>Interview questions for {path.title}</Link> : <Link to="/interviews">Interview preparation</Link>} ·{' '}
          {pathAssessment ? <Link to={assessmentPath(pathAssessment.id)}>{pathAssessment.title} assessment</Link> : <Link to="/assessments">Assessments</Link>}
        </p>
      </section>

      {path.related.length > 0 && (
        <section aria-labelledby="related-heading">
          <h2 id="related-heading">Related paths</h2>
          <ul className="link-list">
            {path.related.map((id) => {
              const r = CAREER_PATHS.find((p) => p.id === id)!;
              return (
                <li key={id}>
                  <Link to={`/career-paths/${id}`}>{r.title}</Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {guide && study && <RoadmapSources plan={study.plan} roadmap={guide}/>}
      </details>
    </article>
  );
}
