import type { Experiment } from '../types';
import { coverage, silence } from './visibility';
import { dataset, judge } from './grading';
import { pipeline } from './pipeline';
import { gate, requirements } from './release';
import { drift, canary } from './operations';

export const experiments: Experiment[] = [silence, coverage, dataset, pipeline, judge, drift, gate, canary, requirements];
