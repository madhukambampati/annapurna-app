/**
 * Every route of the site, with its head data and a readable no-JavaScript
 * fallback. Used by the build-time prerender (pages.ts) and checked by tests.
 * Indexable pages go into the sitemap; noindex pages are still prerendered so
 * that every real URL returns 200 and unknown URLs can return a real 404.
 */
import type { LessonContent } from '../content/schema';
import { CAREER_READINESS } from '../data/careerReadiness';
import { findDoc } from '../data/catalog';
import { CAREER_PATHS, pathSkills } from '../data/careers';
import { guidedRoadmap } from '../data/guidedRoadmaps';
import { journey } from '../data/journey';
import { LEARN_PAGE, VISUAL_PAGE, CAREER_PAGE, SEARCH_PAGE, HOME } from '../data/pages';
import { orderedTopicLessons } from '../data/sequence';
import { findSkill } from '../data/skills';
import { TOPIC_START } from '../data/topicStart';
import { SUPPORT } from '../data/support';
import { DOMAINS, TOPICS } from '../data/topics';
import { UI_MESSAGES } from '../i18n/messages';
import { findLesson, LESSONS, lessonPath } from '../lessons/registry';
import { tracks } from '../programming/courses/all';
import { emptyProgress } from '../platform/progress/model';
import { LANGUAGE_COURSES, PROGRAMMING } from '../programming/catalogue';
import type { LanguageCourse } from '../programming/types';
import { programmingHead } from './programming';
import { modules, studioHead } from '../studio/catalog';
import { experiments } from '../studio/inventory';
import { applied, activityHead } from '../studio/titles';
import { tracks as specializations, trackHead } from '../studio/paths';
import { incidents } from '../studio/cases';
import { projects as builds } from '../studio/projects';
import { EXTRA_PAGES } from './extraPages';
import { homeTitle, lessonOgImage, pageTitle, type Breadcrumb, type HeadData } from './meta';

export interface SitePage {
  head: HeadData;
  /** Inner HTML of <noscript> (already escaped). */
  noscript: string;
  /** Optional escaped first section for the initial, pre-interaction view. */
  opening?: string;
}

const contentFiles = import.meta.glob<LessonContent>('../../content/*/en.json', { eager: true, import: 'default' });

export function lessonContent(id: string): LessonContent {
  const c = contentFiles[`../../content/${id}/en.json`];
  if (!c) throw new Error(`Missing content ${id}/en`);
  return c;
}

export const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const ui = UI_MESSAGES.en;
const SITE = ui['site.name'];
const e = escapeHtml;
export const h = {
  p: (s: string) => `<p>${e(s)}</p>`,
  ps: (xs: readonly string[]) => xs.map((s) => `<p>${e(s)}</p>`).join(''),
  ul: (xs: readonly string[]) => `<ul>${xs.map((s) => `<li>${e(s)}</li>`).join('')}</ul>`,
  links: (xs: readonly { href: string; text: string; note?: string }[]) =>
    `<ul>${xs.map((x) => `<li><a href="${e(x.href)}">${e(x.text)}</a>${x.note ? ` – ${e(x.note)}` : ''}</li>`).join('')}</ul>`,
  h1: (s: string) => `<h1>${e(s)}</h1>`,
  h2: (s: string) => `<h2>${e(s)}</h2>`,
  supportLink: ({ href, label }: (typeof SUPPORT)[keyof typeof SUPPORT]) =>
    `<a href="${e(href)}" rel="noopener noreferrer">${e(label)}</a>`,
};

const crumbsHtml = (crumbs: readonly Breadcrumb[]) =>
  crumbs.length > 1 ? `<p>${crumbs.slice(0, -1).map((c) => `<a href="${e(c.path)}">${e(c.name)}</a>`).join(' › ')}</p>` : '';

/** Wrap fallback content: breadcrumbs, body and the "needs JavaScript" note. */
export const wrap = (crumbs: readonly Breadcrumb[], body: string) => `<main class="noscript">${crumbsHtml(crumbs)}${body}<p>${e(ui['noscript.note'])}</p></main>`;

const HOME_CRUMB: Breadcrumb = { name: ui['nav.home'], path: '/' };

function homePage(): SitePage {
  return {
    head: { title: homeTitle(SITE, ui['site.tagline']), description: ui['site.metaDescription'], path: '/', type: 'website' },
    noscript: wrap(
      [],
      h.h1(HOME.title) + h.p(HOME.intro) + h.h2('Career paths') +
        h.links(CAREER_PATHS.filter((p) => p.focus).map((p) => ({ href: `/career-paths/${p.id}`, text: p.title, note: p.summary }))) +
        h.links([{ href: '/programming', text: PROGRAMMING.title, note: PROGRAMMING.description }]) +
        h.h2('Lessons') + h.links(LESSONS.map((l) => ({ href: lessonPath(l), text: l.title, note: l.summary }))) +
        h.h2(ui['support.heading']) + h.p(ui['support.optional']) + h.supportLink(SUPPORT.coffee) +
        ` · <a href="/sponsors">${e(ui['support.sponsor'])}</a>`,
    ),
  };
}

function learnPage(): SitePage {
  const crumbs = [HOME_CRUMB, { name: ui['nav.learn'], path: '/learn' }];
  return {
    head: { title: pageTitle(LEARN_PAGE.title, SITE), description: LEARN_PAGE.description, path: '/learn', breadcrumbs: crumbs },
    noscript: wrap(
      crumbs,
      h.h1(LEARN_PAGE.title) + h.p(LEARN_PAGE.intro) +
        DOMAINS.map((d) => h.h2(d.name) + h.links(TOPICS.filter((t) => t.domain === d.id).map((t) => ({ href: `/learn/${t.id}`, text: t.name, note: t.summary })))).join(''),
    ),
  };
}

// Build only. Use the same exercises as the interactive pages without adding
// the five language simulations to the client-side catalogue or home bundle.
const courses = import.meta.glob<LanguageCourse>('../programming/{python,javascript,typescript,java,rust}.ts', { eager: true, import: 'default' });

function programmingPages(): SitePage[] {
  const head = programmingHead();
  const opening = h.h1(PROGRAMMING.title) + h.p(PROGRAMMING.intro);
  const links = LANGUAGE_COURSES.map(course => ({ href: programmingHead(course).path, text: course.name, note: course.summary }));
  return [
    { head, opening, noscript: wrap(head.breadcrumbs, opening + h.links(links)) },
    ...LANGUAGE_COURSES.map(course => {
      const content = courses['../programming/' + course.id + '.ts'];
      if (!content || content.id !== course.id) throw new Error('Missing programming course ' + course.id);
      const head = programmingHead(course);
      const opening = h.h1(course.name + ' foundations') + h.p(course.summary);
      const examples = content.steps.map(step => {
        const trace = step.run(step.input.initial, false);
        const code = '<div class="code-sample"><pre tabindex="0"><code>' + e(trace.lines.join('\n')) + '</code></pre></div>';
        return h.h2(step.title) + h.p(step.concept) + code + h.p(step.prediction.question)
          + '<details><summary>Check your prediction</summary>' + h.p(step.prediction.choices[step.prediction.correct]!)
          + h.p(step.prediction.why) + '</details>' + h.p(step.takeaway);
      }).join('');
      const track = tracks[course.id];
      const workshops = (first: boolean) => track.topics.filter(t => t.id.startsWith('first-') === first).map(topic => h.h2(topic.level + ' · ' + topic.title) +
        h.p(topic.explain) + h.p(topic.task) + h.p(topic.interview[0]) + h.p(topic.interview[1])).join('');
      const project = [track.project, ...track.projects ?? []].map(p => h.h2(p.title) + h.p(p.brief)).join('');
      return { head, opening, noscript: wrap(head.breadcrumbs, opening + h.p(content.version) + workshops(true) + examples + workshops(false) + project) };
    }),
  ];
}

function topicPages(): SitePage[] {
  return TOPICS.map((t) => {
    const crumbs = [HOME_CRUMB, { name: ui['nav.learn'], path: '/learn' }, { name: t.name, path: `/learn/${t.id}` }];
    const lessons = orderedTopicLessons(t.id);
    const start = TOPIC_START[t.id];
    const prep = start?.before.map((id) => {
      const lesson = findLesson(id)!;
      return { href: lessonPath(lesson), text: lesson.title };
    }) ?? [];
    return {
      head: {
        title: pageTitle(`${t.name} lessons`, SITE),
        description: `${t.summary} Free interactive lessons with animated diagrams and simulations.`,
        path: `/learn/${t.id}`,
        breadcrumbs: crumbs,
        noindex: lessons.length === 0,
      },
      noscript: wrap(
        crumbs,
        h.h1(t.name) + h.p(t.summary) +
          (start ? h.h2('Start here') + h.p(start.instruction) : '') +
          (prep.length ? h.h2('Learn these first') + h.links(prep) : '') +
          (lessons.length ? h.h2(`All ${lessons.length} steps, in order`) + h.links(lessons.map((l, i) => ({ href: lessonPath(l), text: `Step ${i + 1} · ${l.title}`, note: l.summary }))) : '') +
          (t.planned.length ? h.h2('Planned lessons') + h.ul(t.planned.map((p) => p.title)) : ''),
      ),
    };
  });
}

function lessonPages(): SitePage[] {
  return LESSONS.map((l) => {
    const c = lessonContent(l.id);
    const topic = TOPICS.find((t) => t.id === l.topic)!;
    const crumbs = [HOME_CRUMB, { name: ui['nav.learn'], path: '/learn' }, { name: topic.name, path: `/learn/${topic.id}` }, { name: l.title, path: lessonPath(l) }];
    return {
      opening: h.h1(c.title) + h.h2(c.introduction.question) + h.p(c.introduction.meaning) + h.h2(ui['intro.purpose']) + h.p(c.introduction.purpose),
      head: { title: pageTitle(c.title, SITE), description: c.metaDescription, path: lessonPath(l), image: lessonOgImage(l.id), type: 'article', breadcrumbs: crumbs },
      noscript: wrap(
        crumbs,
        `<p>${e(topic.name)}</p>` + h.h1(c.title) +
          h.h2(c.introduction.question) + h.p(c.introduction.meaning) +
          h.h2(ui['intro.purpose']) + h.p(c.introduction.purpose) +
          h.h2(ui['intro.example']) + h.p(c.introduction.example) +
          h.h2(ui['intro.check']) + h.p(c.introduction.check) +
          `<details><summary>${e(ui['intro.reveal'])}</summary>${h.p(c.introduction.answer)}</details>` +
          h.h2(ui['intro.words']) + '<dl>' + Object.entries(c.vocabulary).map(([name, meaning]) =>
            '<dt>' + e(name) + '</dt><dd>' + e(meaning) + '</dd>').join('') + '</dl>' +
          h.h2(ui['section.objectives']) + h.ul(c.objectives ?? []) +
          h.h2(ui['section.analogy']) + h.ps(c.analogy.paragraphs) +
          h.h2(ui['section.explanation']) + h.ps(c.explanation.paragraphs) +
          h.h2(ui['section.summary']) + h.ul(c.summary ?? []),
      ),
    };
  });
}

function careerPages(): SitePage[] {
  const indexCrumbs = [HOME_CRUMB, { name: ui['nav.careerPaths'], path: '/career-paths' }];
  const index: SitePage = {
    head: { title: pageTitle(CAREER_PAGE.title, SITE), description: CAREER_PAGE.description, path: '/career-paths', breadcrumbs: indexCrumbs },
    noscript: wrap(indexCrumbs, h.h1(CAREER_PAGE.title) + h.p(CAREER_PAGE.intro) + h.links(CAREER_PATHS.map((p) => ({ href: `/career-paths/${p.id}`, text: p.title, note: p.summary })))),
  };
  return [
    index,
    ...CAREER_PATHS.map((p) => {
      const crumbs = [...indexCrumbs, { name: p.title, path: `/career-paths/${p.id}` }];
      const guide = guidedRoadmap(p.id);
      const readiness = CAREER_READINESS[p.id];
      const before = readiness ? h.h2('Before you start') + h.p(readiness.instruction) + h.links(readiness.resources.map((key) => {
        const resource = findDoc(key)!;
        return { href: resource.url, text: resource.title };
      })) : '';
      const steps = guide ? h.h2('Step-by-step roadmap') + h.p(guide.start)
        + `<ol>${journey(p.id, emptyProgress()).topics.map((topic) => {
          const step = guide.steps.find(s => s.id === topic.milestone)!;
          const links = (keys: readonly string[]) => h.links(keys.map(key => { const item = findDoc(key)!; return { href: item.url, text: item.title }; }));
          return `<li><strong>${e(topic.title)}</strong>${h.p(topic.about)}${topic.first ? h.p(step.learn) : ''}${links(topic.resources)}`
            + (topic.extra.length ? h.p('Extra lessons and labs') + links(topic.extra) : '')
            + (topic.last ? h.ps([step.practice, step.doneWhen]) : '') + '</li>';
        }).join('')}</ol>`
        : '';
      return {
        head: {
          title: pageTitle(`${p.title} roadmap`, SITE),
          description: `${p.summary} Free roadmap with skills in order, tools, projects and interview preparation.`,
          path: `/career-paths/${p.id}`,
          breadcrumbs: crumbs,
          noindex: !p.focus,
        },
        opening: h.h1(p.title) + h.p(p.summary) + (guide ? h.h2('Step-by-step roadmap') + h.p(guide.start) : ''),
        noscript: wrap(crumbs, h.h1(p.title) + before + steps + h.ps(p.intro) + h.h2('Skills and prerequisites') + h.ul(pathSkills(p).map((s) => findSkill(s)!.name)) + h.h2('Industry examples · some require external training') + h.ul(p.tools)),
      };
    }),
  ];
}

function simplePage(path: string, title: string, description: string, intro: string, navName: string, noindex = false): SitePage {
  const crumbs = [HOME_CRUMB, { name: navName, path }];
  return { head: { title: pageTitle(title, SITE), description, path, breadcrumbs: crumbs, noindex }, noscript: wrap(crumbs, h.h1(title) + h.p(intro)) };
}

function engineeringPages(): SitePage[] {
  const detail = (head:HeadData,body:string):SitePage => ({
    head, noscript:wrap(head.breadcrumbs??[], h.h1(head.title.replace(/ – TechVisual$/, ''))+h.p(head.description)+body),
  });
  const links=(ids:string[])=>h.links(ids.map(id=>({href:'/engineering/'+id,text:modules.find(m=>m.id===id)!.title})));
  return [
    detail(studioHead(),links(modules.map(m=>m.id))+h.links(specializations.map(t=>({href:trackHead(t).path,text:t.title})))+
      h.links(applied.map(a=>({href:a.path,text:a.title})))),
    ...modules.map(m=>{
      const e=experiments.find(x=>x.id===m.id)!;
      return detail(studioHead(m),h.p(e.purpose)+h.p(e.analogy)+h.h2('How it works')+h.ul(e.mechanics)+h.p(e.example)+
        h.h2('Try it')+h.p(e.task)+h.p(e.tradeoff)+h.h2('Sources')+h.links(e.sources.map(([text,href])=>({text,href}))));
    }),
    ...specializations.map(t=>detail(trackHead(t),t.stages.map(s=>h.p(s.goal)+links(s.modules)).join('')+
      h.links(applied.filter(a=>a.id===t.id).map(a=>({href:a.path,text:a.title}))))),
    ...applied.map(a=>{
      const p=builds[a.id]!;
      const c=incidents[a.id]!;
      return detail(activityHead(a),a.kind==='case'?h.p(c.ticket)+h.ul(c.system)+h.p(c.metrics):
        h.p(p.rule)+h.p(p.limit)+h.ul(p.build)+h.p(p.extension)+links(p.modules));
    }),
  ];
}

/** Every route the app serves. */
export function sitePages(): SitePage[] {
  return [
    homePage(),
    learnPage(),
    ...programmingPages(),
    ...engineeringPages(),
    ...topicPages(),
    ...lessonPages(),
    ...careerPages(),
    simplePage('/visual-learning', VISUAL_PAGE.title, VISUAL_PAGE.description, VISUAL_PAGE.intro, ui['nav.visual']),
    simplePage('/search', SEARCH_PAGE.title, SEARCH_PAGE.description, SEARCH_PAGE.intro, ui['nav.search'], true),
    simplePage('/help', 'Learning Help', 'Ask questions about TechVisual lessons with study notes or optional on-device AI.', 'Ask a question about a lesson.', ui['nav.help'], true),
    ...EXTRA_PAGES(),
  ];
}
