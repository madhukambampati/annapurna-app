import en from '../../../content/mlops-model-drift/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'mlops-model-drift', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
