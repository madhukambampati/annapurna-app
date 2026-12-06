import { LABS, labPath, PLANNED_LABS } from '../data/labs';
import { LABS_PAGE, TROUBLESHOOTING_PAGE } from '../data/pages';
import { SCENARIOS, scenarioPath } from '../data/scenarios';
import { TOPICS } from '../data/topics';
import { UI_MESSAGES } from '../i18n/messages';
import { pageTitle } from './meta';
import { h, wrap, type SitePage } from './sitePages';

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
        h.h1(LABS_PAGE.title) + h.p(LABS_PAGE.intro) + h.links(LABS.map((l) => ({ href: labPath(l.id), text: l.title, note: l.summary }))) +
          h.h2('Planned labs') + h.ul(PLANNED_LABS.map((l) => `${l.title}: ${l.summary}`)),
      ),
    },
    ...LABS.map((l) => {
      const c = [...crumbs, { name: l.title, path: labPath(l.id) }];
      return {
        head: { title: pageTitle(l.title, SITE), description: l.summary, path: labPath(l.id), breadcrumbs: c },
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
        noscript: wrap(c, h.h1(s.title) + h.p(s.summary) + h.h2('The alert') + h.ps(s.alert)),
      };
    }),
  ];
}

/** Routes for the practice and career sections (labs, scenarios, projects, …). */
export function EXTRA_PAGES(): SitePage[] {
  return [...labPages(), ...scenarioPages()];
}
