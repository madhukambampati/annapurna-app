import { LABS, LABS_BY_LEVEL, labPath, PLANNED_LABS } from '../data/labs';
import { ASSESSMENTS_PAGE, COMPARE_PAGE, INTERVIEWS_PAGE, PROJECTS_PAGE, WORKPLACE_PAGE, LABS_PAGE, TROUBLESHOOTING_PAGE } from '../data/pages';
import { INTERVIEW_SETS, interviewPath } from '../data/interviews';
import { ASSESSMENTS, assessmentPath } from '../data/assessments';
import { PROJECTS, projectPath } from '../data/projects';
import { TICKETS, ticketPath } from '../data/workplace';
import { findPath } from '../data/careers';
import { COMPARISONS, comparisonPath } from '../data/comparisons';
import { SCENARIOS, scenarioPath } from '../data/scenarios';
import { TOPICS } from '../data/topics';
import { SUPPORT } from '../data/support';
import { ABOUT, analyticsStatement, PRIVACY, SPONSORS, SPONSORS_PAGE, type Section } from '../data/site';
import { UI_MESSAGES } from '../i18n/messages';
import { pageTitle } from './meta';
import { learningHead, learningIntro, learningStatus } from './myLearning';
import { escapeHtml, h, wrap, type SitePage } from './sitePages';

const ui = UI_MESSAGES.en;
const SITE = ui['site.name'];
const HOME = { name: ui['nav.home'], path: '/' };

function labPages(): SitePage[] {
  const crumbs = [HOME, { name: ui['nav.labs'], path: '/labs' }];
  return [
    {
      head: { title: pageTitle(LABS_PAGE.title, SITE), description: LABS_PAGE.description, path: '/labs', breadcrumbs: crumbs },
      noscript: wrap(
        crumbs,
        h.h1(LABS_PAGE.title) + h.p(LABS_PAGE.intro) + h.links(LABS_BY_LEVEL.map((l) => ({ href: labPath(l.id), text: l.title, note: l.summary }))) +
          (PLANNED_LABS.length ? h.h2('Planned labs') + h.ul(PLANNED_LABS.map((l) => `${l.title}: ${l.summary}`)) : ''),
      ),
    },
    ...LABS.map((l) => {
      const c = [...crumbs, { name: l.title, path: labPath(l.id) }];
      return {
        head: { title: pageTitle(l.title, SITE), description: l.summary, path: labPath(l.id), breadcrumbs: c },
        opening: h.h1(l.title) + h.ps(l.intro),
        noscript: wrap(c, h.h1(l.title) + h.ps(l.intro) + h.h2('Tasks') + h.ul(l.tasks.map((t) => `${t.title}: ${t.detail}`))),
      };
    }),
  ];
}

function scenarioPages(): SitePage[] {
  const crumbs = [HOME, { name: ui['nav.troubleshooting'], path: '/troubleshooting' }];
  const topics = TOPICS.filter((t) => SCENARIOS.some((s) => s.topic === t.id));
  return [
    {
      head: { title: pageTitle(TROUBLESHOOTING_PAGE.title, SITE), description: TROUBLESHOOTING_PAGE.description, path: '/troubleshooting', breadcrumbs: crumbs },
      noscript: wrap(
        crumbs,
        h.h1(TROUBLESHOOTING_PAGE.title) + h.p(TROUBLESHOOTING_PAGE.intro) +
          topics.map((t) => h.h2(t.name) + h.links(SCENARIOS.filter((s) => s.topic === t.id).map((s) => ({ href: scenarioPath(s), text: s.title, note: s.summary })))).join(''),
      ),
    },
    ...SCENARIOS.map((s) => {
      const c = [...crumbs, { name: s.title, path: scenarioPath(s) }];
      return {
        head: { title: pageTitle(s.title, SITE), description: s.summary, path: scenarioPath(s), breadcrumbs: c },
        opening: h.h1(s.title) + h.p(s.summary) + h.h2('The alert') + h.ps(s.alert),
        noscript: wrap(c, h.h1(s.title) + h.p(s.summary) + h.h2('The alert') + h.ps(s.alert)),
      };
    }),
  ];
}

function comparePages(): SitePage[] {
  const crumbs = [HOME, { name: ui['nav.compare'], path: '/compare' }];
  return [
    { head: { title: pageTitle(COMPARE_PAGE.title, SITE), description: COMPARE_PAGE.description, path: '/compare', breadcrumbs: crumbs }, noscript: wrap(crumbs, h.h1(COMPARE_PAGE.title) + h.p(COMPARE_PAGE.intro) + h.links(COMPARISONS.map((c) => ({ href: comparisonPath(c.id), text: c.title, note: c.summary })))) },
    ...COMPARISONS.map((c) => {
      const cr = [...crumbs, { name: c.title, path: comparisonPath(c.id) }];
      const [a, b] = c.options;
      return {
        head: { title: pageTitle(c.title, SITE), description: c.summary, path: comparisonPath(c.id), breadcrumbs: cr, type: 'article' as const },
        noscript: wrap(cr, h.h1(c.title) + h.ps(c.intro) + h.ul(c.rows.map((r) => `${r.criterion}: ${a}: ${r.a}. ${b}: ${r.b}.`)) + h.h2(`Choose ${a} when`) + h.ul(c.chooseA) + h.h2(`Choose ${b} when`) + h.ul(c.chooseB)),
      };
    }),
  ];
}

function interviewPages(): SitePage[] {
  const crumbs = [HOME, { name: ui['nav.interviews'], path: '/interviews' }];
  return [
    { head: { title: pageTitle(INTERVIEWS_PAGE.title, SITE), description: INTERVIEWS_PAGE.description, path: '/interviews', breadcrumbs: crumbs }, noscript: wrap(crumbs, h.h1(INTERVIEWS_PAGE.title) + h.p(INTERVIEWS_PAGE.intro) + h.links(INTERVIEW_SETS.map((s) => ({ href: interviewPath(s.pathId), text: `${findPath(s.pathId)!.title} interview questions` })))) },
    ...INTERVIEW_SETS.map((s) => {
      const p = findPath(s.pathId)!;
      const cr = [...crumbs, { name: p.title, path: interviewPath(s.pathId) }];
      const title = `${p.title} interview questions`;
      return {
        head: { title: pageTitle(title, SITE), description: `${s.questions.length} ${p.title} interview questions with model answers, scoring rubrics and red flags. Free practice.`, path: interviewPath(s.pathId), breadcrumbs: cr },
        noscript: wrap(cr, h.h1(title) + h.p(s.intro) + s.questions.map((q) => h.h2(q.question) + h.ps(q.answer)).join('')),
      };
    }),
  ];
}

function assessmentPages(): SitePage[] {
  const crumbs = [HOME, { name: ui['nav.assessments'], path: '/assessments' }];
  return [
    { head: { title: pageTitle(ASSESSMENTS_PAGE.title, SITE), description: ASSESSMENTS_PAGE.description, path: '/assessments', breadcrumbs: crumbs }, noscript: wrap(crumbs, h.h1(ASSESSMENTS_PAGE.title) + h.p(ASSESSMENTS_PAGE.intro) + h.links(ASSESSMENTS.map((a) => ({ href: assessmentPath(a.id), text: a.title, note: a.summary })))) },
    ...ASSESSMENTS.map((a) => {
      const cr = [...crumbs, { name: a.title, path: assessmentPath(a.id) }];
      return { head: { title: pageTitle(`${a.title} assessment`, SITE), description: a.summary, path: assessmentPath(a.id), breadcrumbs: cr }, noscript: wrap(cr, h.h1(`${a.title} assessment`) + h.p(a.summary)) };
    }),
  ];
}

function projectAndWorkplacePages(): SitePage[] {
  const pc = [HOME, { name: ui['nav.projects'], path: '/projects' }];
  const wc = [HOME, { name: ui['nav.workplace'], path: '/workplace' }];
  return [
    { head: { title: pageTitle(PROJECTS_PAGE.title, SITE), description: PROJECTS_PAGE.description, path: '/projects', breadcrumbs: pc }, noscript: wrap(pc, h.h1(PROJECTS_PAGE.title) + h.p(PROJECTS_PAGE.intro) + h.links(PROJECTS.map((p) => ({ href: projectPath(p.id), text: p.title, note: p.summary })))) },
    ...PROJECTS.map((p) => {
      const cr = [...pc, { name: p.title, path: projectPath(p.id) }];
      return { head: { title: pageTitle(`${p.title} (portfolio project)`, SITE), description: p.summary, path: projectPath(p.id), breadcrumbs: cr }, noscript: wrap(cr, h.h1(p.title) + h.ps(p.brief) + h.h2('Requirements') + h.ul(p.requirements) + h.h2('Steps') + h.ul(p.steps.map((s) => s.text))) };
    }),
    { head: { title: pageTitle(WORKPLACE_PAGE.title, SITE), description: WORKPLACE_PAGE.description, path: '/workplace', breadcrumbs: wc }, noscript: wrap(wc, h.h1(WORKPLACE_PAGE.title) + h.p(WORKPLACE_PAGE.intro) + h.links(TICKETS.map((t) => ({ href: ticketPath(t.id), text: t.title, note: t.summary })))) },
    ...TICKETS.map((t) => {
      const cr = [...wc, { name: t.title, path: ticketPath(t.id) }];
      return { head: { title: pageTitle(t.title, SITE), description: t.summary, path: ticketPath(t.id), breadcrumbs: cr }, noscript: wrap(cr, h.h1(t.title) + h.ps(t.description) + h.h2('Deliverable') + h.p(t.deliverable)) };
    }),
  ];
}

const sectionsHtml = (sections: readonly Section[]) => sections.map((s) => {
  const body = h.h2(s.heading) + h.ps(s.paragraphs) + (s.list ? h.ul(s.list) : '');
  return s.id ? `<section id="${escapeHtml(s.id)}">${body}</section>` : body;
}).join('');

function sitePages(): SitePage[] {
  const info = (page: typeof ABOUT, path: string, nav: 'nav.about' | 'nav.privacy' | 'nav.sponsors', extra = '') => {
    const c = [HOME, { name: ui[nav], path }];
    const support = page === SPONSORS_PAGE ? Object.values(SUPPORT).map(option =>
      h.h2(option.title) + h.p(option.description) + h.supportLink(option)).join('') : '';
    return { head: { title: pageTitle(page.title, SITE), description: page.description, path, breadcrumbs: c }, noscript: wrap(c, h.h1(page.title) + h.p(page.intro) + support + sectionsHtml(page.sections) + extra) };
  };
  return [
    info(ABOUT, '/about', 'nav.about'),
    info(PRIVACY, '/privacy', 'nav.privacy', h.h2('Analytics') + h.p(analyticsStatement())),
    info(SPONSORS_PAGE, '/sponsors', 'nav.sponsors', h.h2('Current sponsors') + (SPONSORS.length ? h.ul(SPONSORS.map((s) => `${s.name}: ${s.description}`)) : h.p('TechVisual has no sponsors at the moment.'))),
    {
      head: learningHead,
      opening: h.h1('My Learning') + h.p(learningIntro) + `<p role="status">${escapeHtml(learningStatus)}</p>`,
      noscript: wrap(learningHead.breadcrumbs, h.h1('My Learning') + h.p('Your progress is stored only in this browser. This page needs JavaScript to read it.')),
    },
    {
      // Developer page for the diagram engine. Prerendered so it is not a 404, but kept out of search (QA TV-020).
      head: { title: pageTitle('Diagram engine preview', SITE), description: 'Developer preview of the TechVisual diagram engine.', path: '/engine-preview', breadcrumbs: [HOME, { name: 'Diagram engine preview', path: '/engine-preview' }], noindex: true },
      noscript: wrap([HOME, { name: 'Diagram engine preview', path: '/engine-preview' }], h.h1('Diagram engine preview') + h.p('A developer page that shows the diagram engine. It needs JavaScript.')),
    },
  ];
}

/** Routes for the practice and career sections (labs, scenarios, projects, …). */
export function EXTRA_PAGES(): SitePage[] {
  return [...labPages(), ...scenarioPages(), ...sitePages(), ...comparePages(), ...interviewPages(), ...assessmentPages(), ...projectAndWorkplacePages()];
}
