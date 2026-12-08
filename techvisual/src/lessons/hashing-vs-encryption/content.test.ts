import en from '../../../content/hashing-vs-encryption/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'hashing-vs-encryption', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
