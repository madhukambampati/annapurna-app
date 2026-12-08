import { describe, expect, it } from 'vitest';
import { connect, transfer } from './sim';

describe('loss', () => {
  it('TCP delivers everything but stalls on loss', () => {
    expect(transfer('tcp', 5, 'call')).toMatchObject({ delivered: 100, stallMs: 300, key: 'callFrozen' });
    expect(transfer('tcp', 5, 'file').key).toBe('fileOk');
  });
  it('UDP keeps going but loses data', () => {
    expect(transfer('udp', 5, 'call')).toMatchObject({ delivered: 95, stallMs: 0, key: 'callOk' });
    expect(transfer('udp', 1, 'file').key).toBe('fileCorrupt');
  });
  it('no loss is fine for both', () => {
    expect(transfer('tcp', 0, 'call').key).toBe('callOk');
    expect(transfer('udp', 0, 'file').key).toBe('fileOk');
  });
});

describe('connecting to a port', () => {
  it('open, closed and filtered ports behave differently over TCP', () => {
    expect(connect('open', 'tcp').key).toBe('connected');
    expect(connect('closed', 'tcp')).toMatchObject({ key: 'refused', ms: 40 });
    expect(connect('filtered', 'tcp')).toMatchObject({ key: 'timeout', ms: 10000 });
  });
  it('UDP has no handshake, so the sender cannot tell', () => {
    expect(connect('open', 'udp').key).toBe('udpUnknown');
  });
});
