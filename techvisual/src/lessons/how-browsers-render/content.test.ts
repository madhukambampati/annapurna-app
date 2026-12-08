import en from '../../../content/how-browsers-render/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'how-browsers-render', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
