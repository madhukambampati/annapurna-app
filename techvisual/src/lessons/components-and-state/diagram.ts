import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'click', kind: 'person', x: 100, y: 190, labelKey: 'node.click', noteKey: 'note.click' },
      { id: 'state', kind: 'object', x: 400, y: 70, labelKey: 'node.state', noteKey: 'note.state' },
      { id: 'vdom', kind: 'function', x: 400, y: 310, labelKey: 'node.vdom', noteKey: 'note.vdom' },
      { id: 'dom', kind: 'image', x: 700, y: 190, labelKey: 'node.dom', noteKey: 'note.dom' },
    ],
    connectors: [
      { id: 'click-state', from: 'click', to: 'state' },
      { id: 'click-vdom', from: 'click', to: 'vdom' },
      { id: 'state-dom', from: 'state', to: 'dom' },
      { id: 'vdom-dom', from: 'vdom', to: 'dom' },
    ],
    compact: { width: 360, height: 540, positions: { click: { x: 180, y: 60 }, state: { x: 90, y: 260 }, vdom: { x: 270, y: 260 }, dom: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'event', descriptionKey: 'step.event', whyKey: 'why.event', activeNodes: ["click", "state"], activeConnectors: ["click-state"], nodeNotes: { state: 'n.event.state' }, packets: [pk('event0', 'click-state', 'p.event.0', 'request', 'forward')] },
    { id: 'render', descriptionKey: 'step.render', whyKey: 'why.render', activeNodes: ["click", "vdom"], activeConnectors: ["click-vdom"], nodeNotes: { vdom: 'n.render.vdom' }, packets: [pk('render0', 'click-vdom', 'p.render.0', 'request', 'forward')] },
    { id: 'diff', descriptionKey: 'step.diff', whyKey: 'why.diff', activeNodes: ["state", "dom"], activeConnectors: ["state-dom"], nodeNotes: { dom: 'n.diff.dom' }, packets: [pk('diff0', 'state-dom', 'p.diff.0', 'request', 'forward')] },
    { id: 'commit', descriptionKey: 'step.commit', whyKey: 'why.commit', activeNodes: ["vdom", "dom"], activeConnectors: ["vdom-dom"], nodeNotes: { dom: 'n.commit.dom' }, packets: [pk('commit0', 'vdom-dom', 'p.commit.0', 'response', 'forward')] },
  ],
};
