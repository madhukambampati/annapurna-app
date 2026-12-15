import { describe, expect, it } from 'vitest';
import { emptyTerminal, historyStep, MAX_LINE_LENGTH, parseArgs, unknownFlagLines, parseCommandLine, runLine, table } from './terminal';

describe('parseCommandLine', () => {
  it('splits words and honours quotes', () => {
    expect(parseCommandLine(`kubectl  get pods -o wide`)).toEqual({ ok: true, argv: ['kubectl', 'get', 'pods', '-o', 'wide'] });
    expect(parseCommandLine(`echo "a b" 'c d' e""f`)).toEqual({ ok: true, argv: ['echo', 'a b', 'c d', 'ef'] });
    expect(parseCommandLine(`echo ""`)).toEqual({ ok: true, argv: ['echo', ''] });
  });
  it('rejects shell features it does not simulate', () => {
    for (const l of ['a | b', 'a; b', 'a && b', 'a > f', 'echo $HOME', 'echo `x`']) expect(parseCommandLine(l).ok).toBe(false);
    expect(parseCommandLine('echo "open').ok).toBe(false);
    expect(parseCommandLine('x'.repeat(MAX_LINE_LENGTH + 1)).ok).toBe(false);
  });
});

describe('parseArgs', () => {
  it('handles = values, spaced values for known flags and booleans', () => {
    expect(parseArgs(['scale', 'deployment/web', '--replicas=5', '-o', 'wide', '--force'], ['o'])).toEqual({
      positional: ['scale', 'deployment/web'],
      flags: { replicas: '5', o: 'wide', force: true },
      unknown: [],
    });
  });
  it('splits supported short bundles and leaves undeclared flag names intact without a known list', () => {
    expect(parseArgs(['-sv'], [], ['s', 'v']).flags).toEqual({ s: true, v: true });
    expect(parseArgs(['-am', 'Update docs'], ['m'], ['a'])).toEqual({
      flags: { a: true, m: 'Update docs' }, positional: [], unknown: [],
    });
    expect(parseArgs(['-sv']).flags).toEqual({ sv: true });
    expect(parseArgs(['-sx'], [], ['s', 'v']).unknown).toEqual(['-sx']);
  });

  it('reports flags outside the known list (QA TV-013)', () => {
    expect(parseArgs(['get', 'pods', '--watch', '-o', 'wide', '--bogus=1'], ['o'], []).unknown).toEqual(['--watch', '--bogus']);
    expect(unknownFlagLines('kubectl', ['--watch'], ['o', 'replicas'])[0]).toBe('kubectl: unknown flag --watch');
  });
});

describe('table', () => {
  it('aligns columns', () => {
    expect(table([['NAME', 'STATUS'], ['web-1', 'Running']])).toEqual(['NAME    STATUS', 'web-1   Running']);
  });
});

describe('runLine', () => {
  const echo = (argv: string[]) => (argv[0] === 'fail' ? { lines: ['nope'], error: true } : { lines: [argv.join(' ')] });
  it('records input, output, errors and history; clear empties the screen', () => {
    let s = runLine(emptyTerminal(['hello']), 'say hi', echo);
    s = runLine(s, 'fail', echo);
    s = runLine(s, 'fail', echo);
    expect(s.lines.map((l) => l.kind)).toEqual(['output', 'input', 'output', 'input', 'error', 'input', 'error']);
    expect(s.history).toEqual(['say hi', 'fail']);
    expect(runLine(s, 'clear', echo).lines).toEqual([]);
  });
  it.each([true, false])('ignores empty input without changing output or command history (raw=%s)', raw => {
    const terminal = runLine(emptyTerminal(), 'say hi', echo);
    let calls = 0;
    for (const line of ['', '  ', '\t  ']) {
      expect(runLine(terminal, line, () => { calls++; return { lines: [] }; }, '$', raw)).toBe(terminal);
    }
    expect(calls).toBe(0);
  });

  it('survives a handler that throws', () => {
    const s = runLine(emptyTerminal(), 'x', () => {
      throw new Error('boom');
    });
    expect(s.lines[1]?.kind).toBe('error');
  });
});

describe('historyStep', () => {
  it('walks up and back down to an empty line', () => {
    const h = ['a', 'b'];
    let r = historyStep(h, null, 'up');
    expect(r).toEqual({ index: 1, value: 'b' });
    r = historyStep(h, r.index, 'up');
    expect(r).toEqual({ index: 0, value: 'a' });
    expect(historyStep(h, 0, 'up')).toEqual({ index: 0, value: 'a' });
    expect(historyStep(h, 0, 'down')).toEqual({ index: 1, value: 'b' });
    expect(historyStep(h, 1, 'down')).toEqual({ index: null, value: '' });
  });
});
