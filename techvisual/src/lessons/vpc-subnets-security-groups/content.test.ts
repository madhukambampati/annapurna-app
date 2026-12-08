import en from '../../../content/vpc-subnets-security-groups/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'vpc-subnets-security-groups', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
