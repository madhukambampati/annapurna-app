import en from '../../../content/linux-filesystem-paths/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'linux-filesystem-paths', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
