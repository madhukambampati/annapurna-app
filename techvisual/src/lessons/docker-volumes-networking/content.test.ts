import en from '../../../content/docker-volumes-networking/en.json';
import { lessonContentSuite } from '../contentSuite';
import { beginner } from './beginner';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'docker-volumes-networking', diagram, beginner, en, models: [EXPERIMENT, BREAK_IT] });
