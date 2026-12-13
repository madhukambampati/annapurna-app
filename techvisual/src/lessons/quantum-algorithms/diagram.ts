import { trace } from '../workflow';

export const diagram = trace(['registry', 'function', 'function', 'test']);
diagram.introKey = 'tech.intro';
diagram.steps[0]!.nodeNotes = { n0: 'tech.note0', n1: 'tech.note1' };
diagram.steps[1]!.nodeNotes = { n2: 'tech.note2' };
diagram.steps[2]!.nodeNotes = { n3: 'tech.note3' };
