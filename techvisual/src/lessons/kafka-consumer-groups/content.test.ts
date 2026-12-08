import en from '../../../content/kafka-consumer-groups/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'kafka-consumer-groups', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
