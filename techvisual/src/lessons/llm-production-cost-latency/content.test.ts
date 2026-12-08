import en from '../../../content/llm-production-cost-latency/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'llm-production-cost-latency', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
