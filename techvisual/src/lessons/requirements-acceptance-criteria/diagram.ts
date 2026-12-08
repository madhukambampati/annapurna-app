import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'ask', kind: 'person', x: 100, y: 190, labelKey: 'node.ask', noteKey: 'note.ask' },
      { id: 'story', kind: 'checklist', x: 400, y: 70, labelKey: 'node.story', noteKey: 'note.story' },
      { id: 'ac', kind: 'test', x: 400, y: 310, labelKey: 'node.ac', noteKey: 'note.ac' },
      { id: 'team', kind: 'person', x: 700, y: 190, labelKey: 'node.team', noteKey: 'note.team' },
    ],
    connectors: [
      { id: 'ask-story', from: 'ask', to: 'story' },
      { id: 'ask-ac', from: 'ask', to: 'ac' },
      { id: 'story-team', from: 'story', to: 'team' },
      { id: 'ac-team', from: 'ac', to: 'team' },
    ],
    compact: { width: 360, height: 540, positions: { ask: { x: 180, y: 60 }, story: { x: 90, y: 260 }, ac: { x: 270, y: 260 }, team: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'ask', descriptionKey: 'step.ask', whyKey: 'why.ask', activeNodes: ["ask", "story"], activeConnectors: ["ask-story"], nodeNotes: { story: 'n.ask.story' }, packets: [pk('ask0', 'ask-story', 'p.ask.0', 'request', 'forward')] },
    { id: 'criteria', descriptionKey: 'step.criteria', whyKey: 'why.criteria', activeNodes: ["ask", "ac"], activeConnectors: ["ask-ac"], nodeNotes: { ac: 'n.criteria.ac' }, packets: [pk('criteria0', 'ask-ac', 'p.criteria.0', 'request', 'forward')] },
    { id: 'examples', descriptionKey: 'step.examples', whyKey: 'why.examples', activeNodes: ["story", "team"], activeConnectors: ["story-team"], nodeNotes: { team: 'n.examples.team' }, packets: [pk('examples0', 'story-team', 'p.examples.0', 'request', 'forward')] },
    { id: 'done', descriptionKey: 'step.done', whyKey: 'why.done', activeNodes: ["ac", "team"], activeConnectors: ["ac-team"], nodeNotes: { team: 'n.done.team' }, packets: [pk('done0', 'ac-team', 'p.done.0', 'response', 'forward')] },
  ],
};
