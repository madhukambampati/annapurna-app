import en from '../../../content/components-and-state/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'components-and-state', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
