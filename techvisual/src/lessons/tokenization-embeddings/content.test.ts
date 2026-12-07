import en from '../../../content/tokenization-embeddings/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'tokenization-embeddings', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
