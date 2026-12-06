import en from '../../../content/horizontal-pod-autoscaler/en.json';
import { lessonContentSuite } from '../contentSuite';
import { diagram } from './diagram';
import { BREAK_IT, EXPERIMENT } from './sim';

lessonContentSuite({ id: 'horizontal-pod-autoscaler', diagram, en, models: [EXPERIMENT, BREAK_IT] });
