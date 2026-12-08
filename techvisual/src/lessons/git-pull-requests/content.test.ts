import en from '../../../content/git-pull-requests/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'git-pull-requests', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
