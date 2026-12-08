import en from '../../../content/ml-training-overfitting/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'ml-training-overfitting', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
