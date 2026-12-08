import en from '../../../content/kafka-delivery-guarantees/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'kafka-delivery-guarantees', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
