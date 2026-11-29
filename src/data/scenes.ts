import { sceneListSchema, type Scene } from '@/lib/sceneSchema';

/**
 * Local scene data. The client reads this directly, so it keeps working
 * when the server is offline. Everything here is original placeholder copy.
 *
 * To use final artwork later: set `kind: 'image'` and `src` to a file in /public.
 */
const rawScenes = [
  {
    id: 'lantern-harbor',
    chapter: 'Chapter One',
    title: 'The Lantern Harbor',
    summary:
      'Placeholder scene. A busy harbor at dusk, where traders and sailors gather beneath rows of lit lanterns.',
    artwork: {
      kind: 'placeholder',
      alt: 'Placeholder artwork of a harbor at dusk with warm lantern light.',
      palette: ['#1c2a44', '#c9803a', '#f0d9a8'],
    },
    hotspots: [
      {
        id: 'lantern-row',
        label: 'The lantern row',
        description: 'Placeholder text about the lanterns that guided ships into port.',
        x: 0.3,
        y: 0.35,
        zoom: 2.4,
      },
      {
        id: 'market-steps',
        label: 'The market steps',
        description: 'Placeholder text about the traders who gathered near the water.',
        x: 0.72,
        y: 0.62,
        zoom: 2.8,
      },
    ],
  },
  {
    id: 'hall-of-columns',
    chapter: 'Chapter Two',
    title: 'The Hall of Columns',
    summary: 'Placeholder scene. A great hall of stone columns, lit from high windows.',
    artwork: {
      kind: 'placeholder',
      alt: 'Placeholder artwork of a stone hall with tall columns and pale light.',
      palette: ['#2b2f3a', '#8a9bb0', '#e8e2d0'],
    },
    hotspots: [],
  },
  {
    id: 'ember-skyline',
    chapter: 'Chapter Three',
    title: 'The Ember Skyline',
    summary: 'Placeholder scene. A city skyline glowing under a storm-colored sky.',
    artwork: {
      kind: 'placeholder',
      alt: 'Placeholder artwork of a city skyline under a red and grey sky.',
      palette: ['#2a1a1f', '#b8442e', '#f2a65a'],
    },
    hotspots: [],
  },
] satisfies unknown[];

// Validating at module load catches data mistakes during development and CI.
export const scenes: Scene[] = sceneListSchema.parse(rawScenes);
