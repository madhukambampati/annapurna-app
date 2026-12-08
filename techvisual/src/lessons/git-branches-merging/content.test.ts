import en from '../../../content/git-branches-merging/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'git-branches-merging', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
