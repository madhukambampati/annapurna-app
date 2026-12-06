import en from '../../../content/terraform-plan-apply/en.json';
import { lessonContentSuite } from '../contentSuite';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'terraform-plan-apply', diagram, en, models: [EXPERIMENT, BREAK_IT] });
