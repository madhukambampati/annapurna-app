import type { MessageKey } from '../i18n/messages';

export interface NavItem {
  path: string;
  label: MessageKey;
  /** Shorter label for the header bar on wide screens. */
  short?: MessageKey;
  /** Shown directly in the header bar on wide screens. */
  primary?: boolean;
}

export interface NavGroup {
  label: MessageKey;
  items: NavItem[];
}

export const NAV_GROUPS: readonly NavGroup[] = [
  {
    label: 'nav.groupLearn',
    items: [
      { path: '/', label: 'nav.home' },
      { path: '/career-paths', label: 'nav.careerPaths', primary: true },
      { path: '/learn', label: 'nav.learn', short: 'nav.learnShort', primary: true },
      { path: '/engineering', label: 'nav.studio' },
      { path: '/programming', label: 'nav.programming' },
      { path: '/visual-learning', label: 'nav.visual' },
      { path: '/compare', label: 'nav.compare' },
      { path: '/help', label: 'nav.help' },
    ],
  },
  {
    label: 'nav.groupPractice',
    items: [
      { path: '/labs', label: 'nav.labs', short: 'nav.labsShort', primary: true },
      { path: '/troubleshooting', label: 'nav.troubleshooting', primary: true },
      { path: '/workplace', label: 'nav.workplace' },
      { path: '/projects', label: 'nav.projects' },
    ],
  },
  {
    label: 'nav.groupCareer',
    items: [
      { path: '/interviews', label: 'nav.interviews', short: 'nav.interviewsShort' },
      { path: '/assessments', label: 'nav.assessments' },
      { path: '/my-learning', label: 'nav.myLearning', primary: true },
    ],
  },
  {
    label: 'nav.groupSite',
    items: [
      { path: '/sponsors', label: 'nav.sponsors' },
      { path: '/about', label: 'nav.about' },
      { path: '/privacy', label: 'nav.privacy' },
    ],
  },
];

export const NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);
