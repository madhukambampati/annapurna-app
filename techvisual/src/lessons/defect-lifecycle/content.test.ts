import en from '../../../content/defect-lifecycle/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'defect-lifecycle', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
