import { describe, expect, it } from 'vitest';
import { kindOf, openConfig, resolvePath } from './sim';

describe('resolvePath', () => {
  it('starts relative paths from the current directory', () => {
    expect(resolvePath('/home/asha', 'notes.txt')).toBe('/home/asha/notes.txt');
    expect(resolvePath('/home/asha', './notes.txt')).toBe('/home/asha/notes.txt');
    expect(resolvePath('/var/log', 'notes.txt')).toBe('/var/log/notes.txt');
  });
  it('follows .. to the parent, and stops at /', () => {
    expect(resolvePath('/var/log', '../asha/notes.txt')).toBe('/var/asha/notes.txt');
    expect(resolvePath('/home/asha', '../../tmp')).toBe('/tmp');
    expect(resolvePath('/', '../../..')).toBe('/');
  });
  it('ignores the current directory for absolute and ~ paths', () => {
    expect(resolvePath('/etc', '/etc/hosts')).toBe('/etc/hosts');
    expect(resolvePath('/etc', '~/notes.txt')).toBe('/home/asha/notes.txt');
    expect(resolvePath('/etc', '~')).toBe('/home/asha');
  });
  it('is case-sensitive', () => {
    expect(kindOf(resolvePath('/home/asha', 'Notes.txt'))).toBe('missing');
    expect(kindOf('/home/asha/notes.txt')).toBe('file');
    expect(kindOf('/var/log')).toBe('dir');
  });
});

describe('a script that opens config.yml', () => {
  it('works only from its own directory when it uses a relative path', () => {
    expect(openConfig('relative', 'appDir')).toEqual({ looked: '/opt/app/config.yml', found: true });
    expect(openConfig('relative', 'cron')).toEqual({ looked: '/home/asha/config.yml', found: false });
  });
  it('works from anywhere with an absolute or script-relative path', () => {
    for (const from of ['appDir', 'home', 'cron'] as const) {
      expect(openConfig('absolute', from).found).toBe(true);
      expect(openConfig('scriptDir', from).found).toBe(true);
    }
  });
});
