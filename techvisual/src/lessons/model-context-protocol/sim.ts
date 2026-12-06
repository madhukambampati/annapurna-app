/** A simplified MCP session: tool discovery, calls, approval, and trust boundaries. */
import type { Inputs, Outcome, PanelModel } from '../../lesson-kit/model';

export type ToolSet = 'readOnly' | 'readWrite' | 'admin';
export type Request = 'summarise' | 'close' | 'delete';

const TOOLS: Record<ToolSet, string[]> = {
  readOnly: ['search_tickets', 'get_ticket'],
  readWrite: ['search_tickets', 'get_ticket', 'create_ticket', 'close_ticket'],
  admin: ['search_tickets', 'get_ticket', 'create_ticket', 'close_ticket', 'delete_project'],
};
const NEEDS: Record<Request, { tool: string; writes: boolean }> = {
  summarise: { tool: 'search_tickets', writes: false },
  close: { tool: 'close_ticket', writes: true },
  delete: { tool: 'delete_project', writes: true },
};

export function session(tools: ToolSet, req: Request, approval: boolean) {
  const need = NEEDS[req];
  const listed = TOOLS[tools];
  const msgs: [string, string][] = [
    ['toServer', 'initialize'],
    ['toClient', 'capabilities'],
    ['toServer', 'tools/list'],
    ['toClient', `${listed.length} tools`],
  ];
  if (!listed.includes(need.tool)) return { key: 'noTool', msgs, tools: listed.length };
  if (need.writes && approval) msgs.push(['toUser', `approve ${need.tool}?`]);
  msgs.push(['toServer', `tools/call ${need.tool}`], ['toClient', 'result']);
  const key = need.writes ? (approval ? 'approval' : req === 'delete' ? 'unguarded' : 'answered') : 'answered';
  return { key, msgs, tools: listed.length };
}

export const EXPERIMENT: PanelModel = {
  testId: 'mcp-exp',
  controls: [
    { kind: 'choice', id: 'tools', labelKey: 'exp.tools', options: (['readOnly', 'readWrite', 'admin'] as const).map((v) => ({ value: v, labelKey: `exp.tools.${v}` })), initial: 'readOnly' },
    { kind: 'choice', id: 'request', labelKey: 'exp.request', options: (['summarise', 'close', 'delete'] as const).map((v) => ({ value: v, labelKey: `exp.request.${v}` })), initial: 'summarise' },
    { kind: 'toggle', id: 'approval', labelKey: 'exp.approval', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const r = session(x.tools as ToolSet, x.request as Request, x.approval as boolean);
    return {
      status: r.key === 'answered' ? 'ok' : r.key === 'unguarded' ? 'overloaded' : 'busy',
      statusKey: `exp.status.${r.key}`,
      metrics: [
        { labelKey: 'exp.m.tools', value: String(r.tools) },
        { labelKey: 'exp.m.messages', value: String(r.msgs.length) },
      ],
      table: { headKeys: ['exp.col.direction', 'exp.col.message'], rows: r.msgs.map(([dir, m]) => ({ cells: [`@exp.dir.${dir}`, m] })) },
    };
  },
};

export function attack(i: { injection: boolean; poisoned: boolean; broadToken: boolean; approval: boolean }) {
  const ev: NonNullable<Outcome['events']> = [];
  const attacked = i.injection || i.poisoned;
  if (!attacked) {
    ev.push({ key: 'break.event.normal', tone: 'ok' });
    return { key: 'safe', events: ev, worst: i.broadToken ? 'deleteProject' : 'ownTickets' };
  }
  if (i.injection) ev.push({ key: 'break.event.injection', tone: 'warn' });
  if (i.poisoned) ev.push({ key: 'break.event.poisoned', tone: 'warn' });
  ev.push({ key: 'break.event.tries', tone: 'bad' });
  if (!i.broadToken) {
    ev.push({ key: 'break.event.scoped', tone: 'ok' });
    return { key: 'limited', events: ev, worst: 'ownTickets' };
  }
  if (i.approval) {
    ev.push({ key: 'break.event.caught', tone: 'ok' });
    return { key: 'caught', events: ev, worst: 'deleteProject' };
  }
  ev.push({ key: 'break.event.deleted', tone: 'bad' });
  return { key: 'compromised', events: ev, worst: 'deleteProject' };
}

export const BREAK_IT: PanelModel = {
  testId: 'mcp-break',
  controls: [
    { kind: 'toggle', id: 'injection', labelKey: 'break.injection', initial: false },
    { kind: 'toggle', id: 'poisoned', labelKey: 'break.poisoned', initial: false },
    { kind: 'toggle', id: 'broadToken', labelKey: 'break.broadToken', initial: false },
    { kind: 'toggle', id: 'approval', labelKey: 'break.approval', initial: true },
  ],
  evaluate(x: Inputs): Outcome {
    const r = attack({ injection: x.injection as boolean, poisoned: x.poisoned as boolean, broadToken: x.broadToken as boolean, approval: x.approval as boolean });
    return {
      status: r.key === 'safe' ? 'ok' : r.key === 'compromised' ? 'overloaded' : 'busy',
      statusKey: `break.status.${r.key}`,
      metrics: [{ labelKey: 'break.m.worst', value: `@break.worst.${r.worst}`, ...(r.worst === 'deleteProject' ? { tone: 'warn' as const } : { tone: 'ok' as const }) }],
      events: r.events,
    };
  },
};
