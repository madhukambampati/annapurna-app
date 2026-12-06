import en from '../../../content/ci-pipelines/en.json';
import { lessonContentSuite } from '../contentSuite';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'ci-pipelines', diagram, en, models: [EXPERIMENT, BREAK_IT] });
