import { describe, expect, it } from 'vitest';
import { bestSource, buildSrcSet, smallestSource } from './artwork';
import type { Scene } from './sceneSchema';

const art: Scene['artwork'] = {
  kind: 'image',
  src: '/art/big.webp',
  sources: [
    { src: '/art/big.webp', width: 2816 },
    { src: '/art/small.webp', width: 1408 },
  ],
  alt: 'test',
  palette: ['#000', '#111', '#222'],
};

describe('artwork helpers', () => {
  it('builds a srcset ordered from small to large', () => {
    expect(buildSrcSet(art)).toBe('/art/small.webp 1408w, /art/big.webp 2816w');
  });

  it('returns no srcset when there is a single image', () => {
    expect(buildSrcSet({ ...art, sources: undefined })).toBeUndefined();
  });

  it('finds the smallest source', () => {
    expect(smallestSource(art)).toBe('/art/small.webp');
  });

  it('picks the smallest source that is wide enough, else the largest', () => {
    expect(bestSource(art, 1000)).toBe('/art/small.webp');
    expect(bestSource(art, 2000)).toBe('/art/big.webp');
    expect(bestSource(art, 9000)).toBe('/art/big.webp');
  });

  it('falls back to src when no sources are listed', () => {
    expect(smallestSource({ ...art, sources: undefined })).toBe('/art/big.webp');
  });
});
