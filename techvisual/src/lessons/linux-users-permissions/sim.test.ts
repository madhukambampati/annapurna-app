import { describe, expect, it } from 'vitest';
import { allowed, classOf, fixScript, symbolic } from './sim';

describe('permission checks', () => {
  it('shows modes the way ls -l does', () => {
    expect(symbolic('640')).toBe('-rw-r-----');
    expect(symbolic('755')).toBe('-rwxr-xr-x');
  });
  it('uses the owner, group or others bits', () => {
    expect(classOf('asha')).toBe('owner');
    expect(classOf('ben')).toBe('group');
    expect(classOf('chen')).toBe('others');
    expect(allowed('640', 'asha', 'w')).toBe(true);
    expect(allowed('640', 'ben', 'r')).toBe(true);
    expect(allowed('640', 'ben', 'w')).toBe(false);
    expect(allowed('640', 'chen', 'r')).toBe(false);
  });
  it('checks only the first matching class', () => {
    expect(allowed('604', 'ben', 'r')).toBe(false);
    expect(allowed('604', 'chen', 'r')).toBe(true);
  });
  it('root bypasses read and write but needs an x bit to execute', () => {
    expect(allowed('600', 'root', 'r')).toBe(true);
    expect(allowed('644', 'root', 'x')).toBe(false);
    expect(allowed('744', 'root', 'x')).toBe(true);
  });
});

describe('fixing Permission denied', () => {
  it('sudo does not help a file with no x bit', () => {
    expect(fixScript('sudo').asha).toBe(false);
  });
  it('chmod 777 works but lets anyone edit the script', () => {
    expect(fixScript('chmod777')).toMatchObject({ asha: true, anyoneEdits: true });
  });
  it('chmod 750 lets the owner and the team run it, nobody else edit it', () => {
    expect(fixScript('chmod750')).toMatchObject({ asha: true, ben: true, anyoneEdits: false });
    expect(fixScript('chmodUx')).toMatchObject({ asha: true, ben: false });
  });
});
