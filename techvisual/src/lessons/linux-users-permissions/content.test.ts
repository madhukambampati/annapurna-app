import en from '../../../content/linux-users-permissions/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'linux-users-permissions', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
