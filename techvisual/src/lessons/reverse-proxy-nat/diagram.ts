import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 760,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'laptop', kind: 'client', x: 90, y: 200, labelKey: 'node.laptop', noteKey: 'note.laptop' },
      { id: 'nat', kind: 'server', x: 260, y: 200, labelKey: 'node.nat', noteKey: 'note.nat' },
      { id: 'proxy', kind: 'loadBalancer', x: 450, y: 200, labelKey: 'node.proxy', noteKey: 'note.proxy' },
      { id: 'app1', kind: 'server', x: 660, y: 80, labelKey: 'node.app1', noteKey: 'note.app1' },
      { id: 'app2', kind: 'server', x: 660, y: 320, labelKey: 'node.app2', noteKey: 'note.app2' },
    ],
    connectors: [
      { id: 'laptop-nat', from: 'laptop', to: 'nat' },
      { id: 'nat-proxy', from: 'nat', to: 'proxy' },
      { id: 'proxy-app1', from: 'proxy', to: 'app1' },
      { id: 'proxy-app2', from: 'proxy', to: 'app2' },
    ],
    compact: { width: 360, height: 540, positions: { laptop: { x: 90, y: 60 }, nat: { x: 90, y: 220 }, proxy: { x: 90, y: 380 }, app1: { x: 270, y: 300 }, app2: { x: 270, y: 470 } } },
  },
  steps: [
    { id: 'send', descriptionKey: 'step.send', whyKey: 'why.send', activeNodes: ['laptop', 'nat'], activeConnectors: ['laptop-nat'], packets: [pk('s', 'laptop-nat', 'packet.private')] },
    { id: 'snat', descriptionKey: 'step.snat', whyKey: 'why.snat', activeNodes: ['nat', 'proxy'], activeConnectors: ['nat-proxy'], nodeNotes: { nat: 'note.mapping' }, packets: [pk('n', 'nat-proxy', 'packet.public')] },
    {
      id: 'proxy', descriptionKey: 'step.proxy', whyKey: 'why.proxy', activeNodes: ['proxy', 'app1'], activeConnectors: ['proxy-app1'],
      nodeNotes: { nat: 'note.mapping', proxy: 'note.terminates' }, packets: [pk('p', 'proxy-app1', 'packet.xff')],
    },
    {
      id: 'app', descriptionKey: 'step.app', whyKey: 'why.app', activeNodes: ['app1', 'proxy'], activeConnectors: ['proxy-app1'],
      nodeNotes: { nat: 'note.mapping', app1: 'note.realIp' }, packets: [pk('a', 'proxy-app1', 'packet.resp', 'response', 'reverse')],
    },
    {
      id: 'back', descriptionKey: 'step.back', whyKey: 'why.back', activeNodes: ['proxy', 'nat', 'laptop'], activeConnectors: ['nat-proxy', 'laptop-nat'],
      nodeNotes: { nat: 'note.mapping' }, packets: [pk('b1', 'nat-proxy', 'packet.toPublic', 'response', 'reverse'), pk('b2', 'laptop-nat', 'packet.toPrivate', 'response', 'reverse')],
    },
    {
      id: 'next', descriptionKey: 'step.next', whyKey: 'why.next', activeNodes: ['proxy', 'app2'], activeConnectors: ['proxy-app2'],
      nodeNotes: { proxy: 'note.roundRobin' }, packets: [pk('x', 'proxy-app2', 'packet.next')],
    },
  ],
};
