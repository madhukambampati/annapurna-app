import { pageTitle, SITE_NAME, type HeadData } from './meta';

// Only public copy belongs in the HTML, even while local progress is loading.
export const learningIntro = 'Your progress stays in this browser. Export it to keep a copy or move it to another device.';
export const learningStatus = 'Loading your saved activities, bookmarks and progress…';
export const learningHead = {
  title: pageTitle('My Learning', SITE_NAME),
  description: 'Your TechVisual progress, stored only in this browser: XP, streaks, badges, bookmarks, and export, import or delete your data.',
  path: '/my-learning',
  breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'My Learning', path: '/my-learning' }],
  noindex: true,
} satisfies HeadData;
