import { describe, expect, it } from 'vitest';
import { initialTf, runTf } from './terraform';
import { restoreWorld } from './snapshot';

describe('Terraform local workspace', () => {
  it('can apply the exact saved plan after reloading', () => {
    let w = initialTf();
    for (const command of ['terraform init', 'set bucket.block_public true', 'terraform plan -out tf.plan']) w = runTf(w, command.split(' ')).world;
    const restored = restoreWorld(JSON.stringify(w))!;
    expect(restored).toEqual(w);
    expect(runTf(restored, ['terraform', 'apply', 'tf.plan']).world.cloud.bucketPublic).toBe(false);
  });
  it('bounds untrusted data and ignores unrelated fields', () => {
    for (const raw of ['{', 'null', '"text"', 'x'.repeat(5000), JSON.stringify({ ...initialTf(), events: ['private text'] })]) expect(restoreWorld(raw)).toBeUndefined();
    expect(restoreWorld(JSON.stringify({ ...initialTf(), transcript: 'private' }))).toEqual(initialTf());
  });
});
