import en from '../../../content/cloud-storage-types/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'cloud-storage-types', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
