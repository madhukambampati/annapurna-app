import en from '../../../content/data-quality-lineage/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'data-quality-lineage', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
