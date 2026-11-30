import type { Scene } from './sceneSchema';

type Artwork = Scene['artwork'];

/** Image sources from smallest to largest. Falls back to the single `src`. */
export function sortedSources(art: Artwork): { src: string; width: number }[] {
  if (art.sources && art.sources.length > 0) {
    return [...art.sources].sort((a, b) => a.width - b.width);
  }
  return art.src ? [{ src: art.src, width: 0 }] : [];
}

/** The `srcset` attribute value, or undefined when there is only one image. */
export function buildSrcSet(art: Artwork): string | undefined {
  if (!art.sources || art.sources.length === 0) return undefined;
  return sortedSources(art)
    .map((item) => `${item.src} ${item.width}w`)
    .join(', ');
}

export function smallestSource(art: Artwork): string | undefined {
  return sortedSources(art)[0]?.src;
}

/** The smallest image that is still wide enough, or the largest one. */
export function bestSource(art: Artwork, neededWidth: number): string | undefined {
  const list = sortedSources(art);
  return (list.find((item) => item.width >= neededWidth) ?? list[list.length - 1])?.src;
}
