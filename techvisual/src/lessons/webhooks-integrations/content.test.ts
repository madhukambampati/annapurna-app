import en from '../../../content/webhooks-integrations/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'webhooks-integrations', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
