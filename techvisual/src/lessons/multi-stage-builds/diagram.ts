import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'], direction: Packet['direction']): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'src', kind: 'file', x: 100, y: 190, labelKey: 'node.src', noteKey: 'note.src' },
      { id: 'build', kind: 'container', x: 400, y: 70, labelKey: 'node.build', noteKey: 'note.build' },
      { id: 'out', kind: 'file', x: 400, y: 310, labelKey: 'node.out', noteKey: 'note.out' },
      { id: 'run', kind: 'image', x: 700, y: 190, labelKey: 'node.run', noteKey: 'note.run' },
    ],
    connectors: [
      { id: 'src-build', from: 'src', to: 'build' },
      { id: 'src-out', from: 'src', to: 'out' },
      { id: 'build-run', from: 'build', to: 'run' },
      { id: 'out-run', from: 'out', to: 'run' },
    ],
    compact: { width: 360, height: 540, positions: { src: { x: 180, y: 60 }, build: { x: 90, y: 260 }, out: { x: 270, y: 260 }, run: { x: 180, y: 460 } } },
  },
  steps: [
    { id: 'context', descriptionKey: 'step.context', whyKey: 'why.context', activeNodes: ["src", "build"], activeConnectors: ["src-build"], nodeNotes: { src: 'n.context.src' }, packets: [pk('context0', 'src-build', 'p.context.0', 'request', 'forward')] },
    { id: 'compile', descriptionKey: 'step.compile', whyKey: 'why.compile', activeNodes: ["build"], activeConnectors: [], nodeNotes: { build: 'n.compile.build' } },
    { id: 'copy', descriptionKey: 'step.copy', whyKey: 'why.copy', activeNodes: ["build", "run"], activeConnectors: ["build-run"], nodeNotes: { run: 'n.copy.run' }, packets: [pk('copy0', 'build-run', 'p.copy.0', 'request', 'forward')] },
    { id: 'ship', descriptionKey: 'step.ship', whyKey: 'why.ship', activeNodes: ["out", "run"], activeConnectors: ["out-run"], nodeNotes: { run: 'n.ship.run' } },
  ],
};
