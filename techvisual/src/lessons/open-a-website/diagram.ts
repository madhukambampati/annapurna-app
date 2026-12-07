import type { DiagramConfig, Packet } from '../../engine';

const p = (id: string, connectorId: string, direction: Packet['direction'], labelKey: string, tone: Packet['tone'] = 'request'): Packet => ({
  id, connectorId, direction, labelKey, tone,
});

export const diagram: DiagramConfig = {
  scene: {
    width: 720,
    height: 300,
    nodes: [
      { id: 'browser', kind: 'client', x: 100, y: 150, labelKey: 'node.browser' },
      { id: 'resolver', kind: 'dns', x: 360, y: 60, labelKey: 'node.resolver' },
      { id: 'ns', kind: 'dns', x: 620, y: 60, labelKey: 'node.nameServers' },
      { id: 'server', kind: 'server', x: 620, y: 240, labelKey: 'node.webServer' },
    ],
    connectors: [
      { id: 'browser-resolver', from: 'browser', to: 'resolver' },
      { id: 'resolver-ns', from: 'resolver', to: 'ns' },
      { id: 'browser-server', from: 'browser', to: 'server' },
    ],
    compact: {
      width: 360,
      height: 420,
      positions: {
        browser: { x: 82, y: 210 },
        resolver: { x: 278, y: 60 },
        ns: { x: 278, y: 210 },
        server: { x: 278, y: 360 },
      },
    },
  },
  steps: [
    { id: 'intro', descriptionKey: 'step.intro', whyKey: 'why.intro', activeNodes: ['browser'] },
    { id: 'cache', descriptionKey: 'step.cache', whyKey: 'why.cache', activeNodes: ['browser'] },
    { id: 'ask', descriptionKey: 'step.ask', whyKey: 'why.ask', activeConnectors: ['browser-resolver'], packets: [p('q1', 'browser-resolver', 'forward', 'packet.dnsQuery')] },
    { id: 'lookup', descriptionKey: 'step.lookup', whyKey: 'why.lookup', activeNodes: ['resolver', 'ns'], activeConnectors: ['resolver-ns'], packets: [p('q2', 'resolver-ns', 'forward', 'packet.dnsQuery')] },
    { id: 'answer', descriptionKey: 'step.answer', whyKey: 'why.answer', activeConnectors: ['resolver-ns'], packets: [p('a1', 'resolver-ns', 'reverse', 'packet.ip', 'response')] },
    { id: 'toBrowser', descriptionKey: 'step.toBrowser', whyKey: 'why.toBrowser', activeNodes: ['resolver'], activeConnectors: ['browser-resolver'], packets: [p('a2', 'browser-resolver', 'reverse', 'packet.ip', 'response')] },
    { id: 'tcp', descriptionKey: 'step.tcp', whyKey: 'why.tcp', activeConnectors: ['browser-server'], packets: [p('t1', 'browser-server', 'forward', 'packet.tcp')] },
    { id: 'tls', descriptionKey: 'step.tls', whyKey: 'why.tls', activeConnectors: ['browser-server'], packets: [p('t2', 'browser-server', 'reverse', 'packet.certificate', 'response')] },
    { id: 'http', descriptionKey: 'step.http', whyKey: 'why.http', activeConnectors: ['browser-server'], packets: [p('h1', 'browser-server', 'forward', 'packet.get')] },
    { id: 'response', descriptionKey: 'step.response', whyKey: 'why.response', activeNodes: ['server'], activeConnectors: ['browser-server'], packets: [p('h2', 'browser-server', 'reverse', 'packet.html', 'response')] },
    { id: 'render', descriptionKey: 'step.render', whyKey: 'why.render', activeNodes: ['browser'], activeConnectors: ['browser-server'], packets: [p('h3', 'browser-server', 'forward', 'packet.more')] },
  ],
};
