import en from '../../../content/terraform-modules-variables/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'terraform-modules-variables', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
