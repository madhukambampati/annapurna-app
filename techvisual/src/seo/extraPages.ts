import { LABS, labPath, PLANNED_LABS } from '../data/labs';
import { LABS_PAGE } from '../data/pages';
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

/** Routes for the practice and career sections (labs, scenarios, projects, …). */
export function EXTRA_PAGES(): SitePage[] {
  return [...labPages()];
}
