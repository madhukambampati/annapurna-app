import en from '../../../content/git-rebase-cherry-pick-revert/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'git-rebase-cherry-pick-revert', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
