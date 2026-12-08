import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'net', kind: 'server', x: 100, y: 190, labelKey: 'node.net', noteKey: 'note.net' },
      { id: 'dom', kind: 'object', x: 400, y: 70, labelKey: 'node.dom', noteKey: 'note.dom' },
      { id: 'cssom', kind: 'file', x: 400, y: 310, labelKey: 'node.cssom', noteKey: 'note.cssom' },
      { id: 'paint', kind: 'image', x: 700, y: 190, labelKey: 'node.paint', noteKey: 'note.paint' },
    ],
    connectors: [
      { id: 'net-dom', from: 'net', to: 'dom' },
      { id: 'net-cssom', from: 'net', to: 'cssom' },
      { id: 'dom-paint', from: 'dom', to: 'paint' },
      { id: 'cssom-paint', from: 'cssom', to: 'paint' },
    ],
    compact: { width: 360, height: 540, positions: { net: { x: 180, y: 60 }, dom: { x: 90, y: 260 }, cssom: { x: 270, y: 260 }, paint: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'html', descriptionKey: 'step.html', whyKey: 'why.html', activeNodes: ["net", "dom"], activeConnectors: ["net-dom"], nodeNotes: { dom: 'n.html.dom' }, packets: [pk('html0', 'net-dom', 'p.html.0', 'request', 'forward')] },
    { id: 'css', descriptionKey: 'step.css', whyKey: 'why.css', activeNodes: ["net", "cssom"], activeConnectors: ["net-cssom"], nodeNotes: { cssom: 'n.css.cssom' }, packets: [pk('css0', 'net-cssom', 'p.css.0', 'request', 'forward')] },
    { id: 'js', descriptionKey: 'step.js', whyKey: 'why.js', activeNodes: ["dom", "paint"], activeConnectors: ["dom-paint"], nodeNotes: { paint: 'n.js.paint' }, packets: [pk('js0', 'dom-paint', 'p.js.0', 'error', 'forward')] },
    { id: 'layout', descriptionKey: 'step.layout', whyKey: 'why.layout', activeNodes: ["cssom", "paint"], activeConnectors: ["cssom-paint"], nodeNotes: { paint: 'n.layout.paint' }, packets: [pk('layout0', 'cssom-paint', 'p.layout.0', 'response', 'forward')] },
  ],
};
