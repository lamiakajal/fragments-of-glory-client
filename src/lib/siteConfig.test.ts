import { describe, expect, it } from 'vitest';
import { siteConfig } from './siteConfig';

describe('siteConfig', () => {
  it('credits the creator', () => {
    expect(siteConfig.creator.name).toBe('Lamia Kajal');
  });

  it('exposes a valid absolute site URL without a trailing slash', () => {
    expect(() => new URL(siteConfig.url)).not.toThrow();
    expect(siteConfig.url.endsWith('/')).toBe(false);
  });

  it('includes creator search keywords', () => {
    expect(siteConfig.keywords).toContain('Lamia Kajal');
  });
});
