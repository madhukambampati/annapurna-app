import { LANGUAGE_COURSES, PROGRAMMING } from '../programming/catalogue';
import { pageTitle, SITE_NAME, type HeadData } from './meta';

/** Shared by the interactive route and its static HTML. No progress in URLs or titles. */
export function programmingHead(course?: (typeof LANGUAGE_COURSES)[number]) {
  const root = { name: 'Programming', path: '/programming' };
  const path = course ? root.path + '/' + course.id : root.path;
  return {
    title: pageTitle(course ? course.name + ' programming for beginners' : PROGRAMMING.title, SITE_NAME),
    description: course?.summary ?? PROGRAMMING.description,
    path,
    breadcrumbs: [{ name: 'Home', path: '/' }, root, ...(course ? [{ name: course.name, path }] : [])],
  } satisfies HeadData;
}
