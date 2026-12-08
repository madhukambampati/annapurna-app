import en from '../../../content/authn-vs-authz/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'authn-vs-authz', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
