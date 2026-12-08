import type { DiagramConfig, Packet } from '../../engine';

const pk = (id: string, connectorId: string, labelKey: string, tone: Packet['tone'] = 'request', direction: Packet['direction'] = 'forward'): Packet => ({ id, connectorId, direction, tone, labelKey });

export const diagram: DiagramConfig = {
  scene: {
    width: 780,
    height: 400,
    tallNodes: true,
    nodes: [
      { id: 'app', kind: 'client', x: 110, y: 90, labelKey: 'node.app', noteKey: 'note.app' },
      { id: 'other', kind: 'client', x: 110, y: 310, labelKey: 'node.other', noteKey: 'note.other' },
      { id: 'db', kind: 'server', x: 380, y: 200, labelKey: 'node.db', noteKey: 'note.db', stateLabelKeys: { down: 'state.crashed' } },
      { id: 'wal', kind: 'file', x: 650, y: 90, labelKey: 'node.wal', noteKey: 'note.wal' },
      { id: 'table', kind: 'database', x: 650, y: 310, labelKey: 'node.table', noteKey: 'note.table500' },
    ],
    connectors: [
      { id: 'app-db', from: 'app', to: 'db' },
      { id: 'other-db', from: 'other', to: 'db' },
      { id: 'db-wal', from: 'db', to: 'wal' },
      { id: 'db-table', from: 'db', to: 'table' },
    ],
    compact: { width: 360, height: 600, positions: { app: { x: 90, y: 70 }, other: { x: 270, y: 70 }, db: { x: 180, y: 270 }, wal: { x: 90, y: 480 }, table: { x: 270, y: 480 } } },
  },
  steps: [
    { id: 'begin', descriptionKey: 'step.begin', whyKey: 'why.begin', activeNodes: ['app', 'db'], activeConnectors: ['app-db'], nodeNotes: { app: 'note.begin' }, packets: [pk('b', 'app-db', 'packet.begin')] },
    {
      id: 'debit', descriptionKey: 'step.debit', whyKey: 'why.debit', activeNodes: ['app', 'db', 'table'], activeConnectors: ['app-db', 'db-table'],
      nodeNotes: { app: 'note.inTxn', table: 'note.pendingA' }, packets: [pk('d', 'app-db', 'packet.debit')],
    },
    {
      id: 'isolation', descriptionKey: 'step.isolation', whyKey: 'why.isolation', activeNodes: ['other', 'db', 'table'], activeConnectors: ['other-db', 'db-table'],
      nodeNotes: { app: 'note.inTxn', table: 'note.pendingA', other: 'note.sees500' },
      packets: [pk('o1', 'other-db', 'packet.select'), pk('o2', 'other-db', 'packet.old', 'response', 'reverse')],
    },
    {
      id: 'credit', descriptionKey: 'step.credit', whyKey: 'why.credit', activeNodes: ['app', 'db', 'table'], activeConnectors: ['app-db', 'db-table'],
      nodeNotes: { app: 'note.inTxn', table: 'note.pendingBoth' }, packets: [pk('c', 'app-db', 'packet.credit')],
    },
    {
      id: 'commit', descriptionKey: 'step.commit', whyKey: 'why.commit', activeNodes: ['app', 'db', 'wal', 'table'], activeConnectors: ['app-db', 'db-wal'],
      nodeNotes: { app: 'note.committed', wal: 'note.fsync', table: 'note.done' }, packets: [pk('m1', 'app-db', 'packet.commit'), pk('m2', 'db-wal', 'packet.fsync')],
    },
    {
      id: 'crash', descriptionKey: 'step.crash', whyKey: 'why.crash', activeNodes: ['db', 'wal', 'table'], activeConnectors: ['db-wal', 'db-table'],
      nodeStates: { db: 'down' }, nodeNotes: { wal: 'note.noCommit', table: 'note.table500' },
      packets: [pk('r1', 'db-wal', 'packet.replay', 'response', 'reverse'), pk('r2', 'db-table', 'packet.undo', 'error')],
    },
  ],
};
