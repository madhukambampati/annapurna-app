import en from '../../../content/ai-guardrails/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'ai-guardrails', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
