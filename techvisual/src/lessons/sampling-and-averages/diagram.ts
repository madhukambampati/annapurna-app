import { trace } from '../workflow';

export const diagram = trace(['database', 'file', 'test', 'registry']);
diagram.introKey = 'tech.intro';
diagram.steps[0]!.nodeNotes = { n0: 'tech.note0', n1: 'tech.note1' };
diagram.scene.nodes[2]!.stateLabelKeys = { degraded: 'tech.warning' };
diagram.steps[1]!.nodeStates = { n2: 'degraded' };
diagram.steps[1]!.nodeNotes = { n2: 'tech.note2' };
diagram.steps[2]!.nodeStates = { n2: 'healthy' };
diagram.steps[2]!.nodeNotes = { n1: 'tech.both', n2: 'tech.repaired', n3: 'tech.note3' };
