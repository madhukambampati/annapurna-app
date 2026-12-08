import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 800,
    height: 380,
    tallNodes: true,
    nodes: [
      { id: 'mobile', kind: 'client', x: 100, y: 190, labelKey: 'node.mobile', noteKey: 'note.mobile' },
      { id: 'rest', kind: 'api', x: 400, y: 70, labelKey: 'node.rest', noteKey: 'note.rest' },
      { id: 'gql', kind: 'api', x: 400, y: 310, labelKey: 'node.gql', noteKey: 'note.gql' },
      { id: 'svc', kind: 'server', x: 700, y: 190, labelKey: 'node.svc', noteKey: 'note.svc' },
    ],
    connectors: [
      { id: 'mobile-rest', from: 'mobile', to: 'rest' },
      { id: 'mobile-gql', from: 'mobile', to: 'gql' },
      { id: 'rest-svc', from: 'rest', to: 'svc' },
      { id: 'gql-svc', from: 'gql', to: 'svc' },
    ],
    compact: { width: 360, height: 540, positions: { mobile: { x: 180, y: 60 }, rest: { x: 90, y: 260 }, gql: { x: 270, y: 260 }, svc: { x: 180, y: 460 } } },
  },
  steps: [
    {
      id: 'rest', descriptionKey: 'step.rest', whyKey: 'why.rest', activeNodes: ['mobile', 'rest'], activeConnectors: ['mobile-rest'],
      nodeNotes: { mobile: 'note.waiting' }, packets: [pk('u', 'mobile-rest', 'packet.getUser'), pk('o', 'mobile-rest', 'packet.getOrders')],
    },
    {
      id: 'nplus1', descriptionKey: 'step.nplus1', whyKey: 'why.nplus1', activeNodes: ['mobile', 'rest'], activeConnectors: ['mobile-rest'],
      nodeNotes: { mobile: 'note.requests12', rest: 'note.fullObjects' }, packets: [pk('p', 'mobile-rest', 'packet.getProducts'), pk('r', 'mobile-rest', 'packet.bigJson', 'response', 'reverse')],
    },
    {
      id: 'graphql', descriptionKey: 'step.graphql', whyKey: 'why.graphql', activeNodes: ['mobile', 'gql'], activeConnectors: ['mobile-gql'],
      nodeNotes: { mobile: 'note.oneRequest' }, packets: [pk('q', 'mobile-gql', 'packet.query'), pk('a', 'mobile-gql', 'packet.exactShape', 'response', 'reverse')],
    },
    {
      id: 'grpc', descriptionKey: 'step.grpc', whyKey: 'why.grpc', activeNodes: ['gql', 'svc'], activeConnectors: ['gql-svc'],
      nodeNotes: { gql: 'note.resolvers', svc: 'note.proto' }, packets: [pk('g', 'gql-svc', 'packet.rpc'), pk('gr', 'gql-svc', 'packet.protobuf', 'response', 'reverse')],
    },
    {
      id: 'restInternal', descriptionKey: 'step.restInternal', whyKey: 'why.restInternal', activeNodes: ['rest', 'svc'], activeConnectors: ['rest-svc'],
      nodeNotes: { rest: 'note.cacheable', svc: 'note.proto' }, packets: [pk('ri', 'rest-svc', 'packet.rpc')],
    },
  ],
};
