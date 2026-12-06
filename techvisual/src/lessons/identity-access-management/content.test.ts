import en from '../../../content/identity-access-management/en.json';
import { lessonContentSuite } from '../contentSuite';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'identity-access-management', diagram, en, models: [EXPERIMENT, BREAK_IT] });
