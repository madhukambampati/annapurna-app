import { describe, expect, it } from 'vitest';
import { build, image } from './sim';

describe('layer cache', () => {
  it('nothing changed: every layer is cached', () => {
    expect(build('none', false).seconds).toBe(0);
  });
  it('a source change with good ordering skips npm ci', () => {
    const r = build('source', false);
    expect(r.layers.find((l) => l.id === 'npmCi')?.rebuilt).toBe(false);
    expect(r.seconds).toBe(22);
  });
  it('copying everything first reinstalls dependencies on every source change', () => {
    const r = build('source', true);
    expect(r.layers.find((l) => l.id === 'npmCi')?.rebuilt).toBe(true);
    expect(r.seconds).toBe(82);
  });
  it('a new base image rebuilds every layer', () => {
    expect(build('base', false).rebuilt).toBe(6);
  });
});

describe('image problems', () => {
  it('a slim, clean image is small', () => {
    expect(image({ fullBase: false, noDockerignore: false, secretInLayer: false, runAsRoot: false })).toMatchObject({ mb: 415, key: 'clean' });
  });
  it('a secret in a layer is the worst problem', () => {
    expect(image({ fullBase: true, noDockerignore: false, secretInLayer: true, runAsRoot: false }).key).toBe('secret');
  });
});
