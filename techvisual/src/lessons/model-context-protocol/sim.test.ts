import { describe, expect, it } from 'vitest';
import { attack, session } from './sim';

describe('MCP session', () => {
  it('discovers tools before calling one', () => {
    const r = session('readOnly', 'summarise', true);
    expect(r.key).toBe('answered');
    expect(r.msgs.map((m) => m[1])).toEqual(['initialize', 'capabilities', 'tools/list', '2 tools', 'tools/call search_tickets', 'result']);
  });
  it('a missing tool means the model cannot act', () => {
    expect(session('readOnly', 'close', true).key).toBe('noTool');
  });
  it('writes wait for approval when it is on', () => {
    expect(session('readWrite', 'close', true).key).toBe('approval');
  });
  it('a destructive tool without approval is unguarded', () => {
    expect(session('admin', 'delete', false).key).toBe('unguarded');
  });
});

describe('attacks', () => {
  const base = { injection: false, poisoned: false, broadToken: false, approval: true };
  it('a user-scoped token limits an injection', () => {
    expect(attack({ ...base, injection: true }).key).toBe('limited');
  });
  it('approval catches the destructive call', () => {
    expect(attack({ ...base, injection: true, broadToken: true }).key).toBe('caught');
  });
  it('broad token and no approval is a compromise', () => {
    expect(attack({ ...base, poisoned: true, broadToken: true, approval: false }).key).toBe('compromised');
  });
});
