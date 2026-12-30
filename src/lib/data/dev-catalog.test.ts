import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DEV_PROGRAMMES, DEV_PROPERTIES, isDevCatalogEnabled } from './dev-catalog';

describe('dev catalog', () => {
  it('never enables samples in production-like environments', () => {
    const env = process.env as Record<string, string | undefined>;
    const previousNode = env.NODE_ENV;
    const previousVercel = env.VERCEL_ENV;
    env.NODE_ENV = 'production';
    env.VERCEL_ENV = 'production';
    assert.equal(isDevCatalogEnabled(), false);
    env.NODE_ENV = 'development';
    env.VERCEL_ENV = 'preview';
    assert.equal(isDevCatalogEnabled(), false);
    env.NODE_ENV = previousNode;
    env.VERCEL_ENV = previousVercel;
  });

  it('marks every sample record as demo', () => {
    assert.ok(DEV_PROPERTIES.every((item) => item.is_demo));
    assert.ok(DEV_PROGRAMMES.every((item) => item.is_demo));
    assert.ok(DEV_PROPERTIES.every((item) => item.slug.startsWith('exemple-')));
    assert.ok(DEV_PROGRAMMES.every((item) => item.slug.startsWith('exemple-')));
  });
});
