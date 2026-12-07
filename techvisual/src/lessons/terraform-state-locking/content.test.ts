import en from '../../../content/terraform-state-locking/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'terraform-state-locking', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
