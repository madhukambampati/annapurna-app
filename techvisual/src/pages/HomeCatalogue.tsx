import { lazy } from '../lib/lazy';
import { Suspense } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../components/ui';
import { LessonCard } from '../components/LessonCard';
import { CAREER_PATHS, FEATURED_PATH_IDS } from '../data/careers';
import { PathCard } from '../components/PathCard';
import { Icon } from '../components/Icons';
import { SupportLink } from '../components/SupportLink';
import { TOPICS } from '../data/topics';
import { LAB_INDEX } from '../data/labIndex';
import { findLesson, LESSONS } from '../lessons/registry';
import { useProgress } from '../platform/progress/store';
import { useI18n } from '../i18n/useI18n';
import { freeAccess, howItWorks, lessonPreviews, pathDescriptions } from '../data/homeTelugu';
import { languageStatus } from '../programming/progression';
import { LANGUAGE_COURSES } from '../programming/catalogue';
import { HOME } from '../data/pages';

const ContinueLearning = lazy(() => import('../components/ContinueLearning'));

const FEATURED_LESSONS = ['open-a-website', 'kubernetes-node-failure', 'rag', 'api-testing'];

export default function HomeCatalogue() {
  const { lang, t } = useI18n();
  const te = lang === 'te';
  const access = te ? freeAccess : HOME;
  const progress = useProgress();
  const inProgress = LANGUAGE_COURSES.filter(c => {
    const course = languageStatus(c.id, progress);
    return course.started && !course.complete;
  });
  const hasHistory = progress.recent.length > 0 || !!progress.careerPath || !!progress.studyPath || !!progress.studyTopic;
  return (
    <>
      {hasHistory ? <Suspense fallback={null}><ContinueLearning /></Suspense> : (
        <section className="home-begin" aria-labelledby="begin-heading" data-testid="home-begin">
          <h2 id="begin-heading">{t('home.beginTitle')}</h2>
          <ol>
            <li>
              <h3><Link to="/programming/python?unit=first-greeting">{t('home.beginCode')} <Icon name="arrow"/></Link></h3>
              <p>{t('home.beginCodeText')}</p>
            </li>
            <li>
              <h3><Link to="/career-paths">{t('home.beginPath')} <Icon name="arrow"/></Link></h3>
              <p>{t('home.beginPathText')}</p>
            </li>
            <li>
              <h3>{t('home.beginSteps')}</h3>
              <p>{t('home.beginStepsText')}</p>
            </li>
          </ol>
        </section>
      )}
      <ul className="totals">
        {([
          ['path', CAREER_PATHS.length, t('home.paths'), '/career-paths'],
          ['learn', LESSONS.length, t('home.lessons'), '/visual-learning'],
          ['lab', LAB_INDEX.length, t('home.labs'), '/labs'],
          ['grid', TOPICS.length, t('home.technologies'), '/learn'],
        ] as const).map(([icon, count, label, to]) => <li key={to}><Link to={to}>
          <Icon name={icon}/><span><strong>{count}</strong>{label}</span>
        </Link></li>)}
      </ul>
      <div className="home-languages">
        <Link to="/programming"><span aria-hidden="true">&lt;/&gt;</span> {te ? 'ప్రోగ్రామింగ్ నేర్చుకోండి' : 'Learn programming'} <Icon name="arrow"/></Link>
        {inProgress.length === 0 ? <span>Python · JavaScript · TypeScript · Java · Rust</span> :
          inProgress.map(c => <Link key={c.id} to={'/programming/' + c.id}>{te ? 'కొనసాగించండి' : 'Resume'} {c.name}</Link>)}
      </div>
      <section aria-labelledby="paths-heading" className="path-section">
        <div className="section-bar">
          <h2 id="paths-heading">{t('home.careers')}</h2>
          <Link to="/career-paths">{t('home.allPaths', { count: CAREER_PATHS.length })} <Icon name="arrow"/></Link>
        </div>
        <ul className="path-grid">
          {FEATURED_PATH_IDS.map(id =>
            <PathCard key={id} description={te ? pathDescriptions[id] : undefined} path={CAREER_PATHS.find(p => p.id === id)!} />)}
        </ul>
      </section>
      <div className="home-next">
        <section aria-labelledby="science-heading">
          <div className="section-bar">
            <h2 id="science-heading">{t('home.science')}</h2>
            <Link to="/learn#domain-computer-science">{t('home.explore')} <Icon name="arrow"/></Link>
          </div>
          <ul className="path-grid science-courses">
            {CAREER_PATHS.filter(p => p.course).map(p => <PathCard key={p.id} path={p} description={te ? pathDescriptions[p.id] : undefined} />)}
          </ul>
        </section>
        <section aria-labelledby="lessons-heading" className="featured-lessons">
          <div className="section-bar"><h2 id="lessons-heading">{t('home.lessons')}</h2>
            <Link to="/learn">{t('home.browse')} <Icon name="arrow"/></Link>
          </div>
          <ul className="card-grid" data-testid="lesson-list">
            {FEATURED_LESSONS.map((id) => (
              <LessonCard key={id} lesson={findLesson(id)!} preview={te ? lessonPreviews[id] : undefined} showTopic />
            ))}
          </ul>
        </section>

        <section className="callout" aria-labelledby="studio-heading">
          <div>
            <h2 id="studio-heading">{t('nav.studio')}</h2>
            <p>{te ? 'ఒక్కసారి చెల్లిస్తే రెండుసార్లు డబ్బులు ఎందుకు కట్ అయ్యాయి? సమాధానం రానప్పుడు మళ్లీ ప్రయత్నించే ముందు ఏమి చూడాలో నేర్చుకోండి.' : 'Why was a customer charged twice? Step through the payment, lose the reply and make the retry safe.'}</p>
          </div>
          <div className="button-row">
            <Link className="btn btn--primary" to="/engineering/duplicate-payment">{te ? 'రెండుసార్లు చెల్లింపు ఎలా జరిగిందో చూడండి' : 'Trace a duplicate payment'}</Link>
            <Link className="btn" to="/engineering">{te ? 'ఇంజినీరింగ్ ప్రయోగాలు చూడండి' : 'Explore engineering experiments'}</Link>
          </div>
        </section>
        <section aria-labelledby="how-heading">
          <h2 id="how-heading">{t('home.how')}</h2>
          <ul className="card-grid card-grid--four">
            {HOME.pillars.map((p) => {
              const copy = te ? howItWorks[p.to] ?? p : p;
              return <Card key={p.to} to={p.to} title={copy.title} summary={copy.text} />;
            })}
          </ul>
        </section>

        <section aria-labelledby="free-heading" className="callout">
          <h2 id="free-heading">{access.freeTitle}</h2>
          {access.free.map((p) => <p key={p}>{p}</p>)}
          <p>
            <Link to="/about">{t('home.whyFree')}</Link> · <Link to="/privacy">{t('nav.privacy')}</Link>
          </p>
        </section>
        <section className="support-strip" aria-labelledby="support-title" id="support">
          <div>
            <h2 id="support-title">{t('support.heading')}</h2>
            <p>{t('support.optional')}</p>
          </div>
          <div className="support-actions">
            <SupportLink kind="coffee" />
            <Link to="/sponsors" className="btn">{t('support.sponsor')} <Icon name="arrow" /></Link>
          </div>
        </section>
      </div>
    </>
  );
}
