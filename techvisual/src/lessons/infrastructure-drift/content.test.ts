import en from '../../../content/infrastructure-drift/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'infrastructure-drift', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
