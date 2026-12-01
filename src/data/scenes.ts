import {
  pendingChapterListSchema,
  sceneListSchema,
  type PendingChapter,
  type Scene,
} from '@/lib/sceneSchema';

/**
 * Local scene data. The client reads this directly, so it keeps working
 * when the server is offline.
 *
 * Artwork files live in /public/art. Each scene lists a small and a large
 * WebP version so phones do not download the full-size image.
 * Hotspot x and y are fractions (0 to 1) of the whole artwork, and
 * `focus` is the part of the artwork kept in view on narrow screens.
 *
 * The text is short, original copy and should be reviewed before launch.
 */
const rawScenes = [
  {
    id: 'river-city',
    chapterNumber: 1,
    chapter: 'Chapter One',
    title: 'The River City',
    summary:
      'Babylon grew beside the Euphrates, and its quays, boats and markets were the lifeline of the city.',
    artwork: {
      kind: 'image',
      src: '/art/fragments-of-glory-babylon-01-river-city.webp',
      sources: [
        {
          src: '/art/fragments-of-glory-babylon-01-river-city-1408.webp',
          width: 1408,
        },
        {
          src: '/art/fragments-of-glory-babylon-01-river-city.webp',
          width: 2816,
        },
      ],
      alt: 'Sunset over a busy river quay in an ancient Mesopotamian city, with reed boats, market awnings and a stepped temple tower on the skyline.',
      palette: ['#1b2a45', '#d98a3d', '#f4d9a0'],
    },
    focus: {
      x: 0.5,
      y: 0.5,
    },
    hotspots: [
      {
        id: 'skyline-tower',
        label: 'The skyline tower',
        description:
          'A stepped temple tower rises above the rooftops. Temples like this stood at the heart of Mesopotamian cities.',
        x: 0.51,
        y: 0.21,
        zoom: 2.4,
      },
      {
        id: 'river-market',
        label: 'The river market',
        description:
          "Grain, pottery and cloth moved along the water, so the riverbank doubled as the city's marketplace.",
        x: 0.76,
        y: 0.5,
        zoom: 2.6,
      },
      {
        id: 'reed-boats',
        label: 'The river boats',
        description:
          'Small boats carried people and cargo along the river and its canals.',
        x: 0.6,
        y: 0.66,
        zoom: 2.6,
      },
    ],
  },
  {
    id: 'hammurabi-court',
    chapterNumber: 2,
    chapter: 'Chapter Two',
    title: 'The Court of Hammurabi',
    summary:
      'Hammurabi ruled Babylon in the 18th century BCE and is remembered for a famous collection of laws. Here, petitioners wait before a seated king.',
    artwork: {
      kind: 'image',
      src: '/art/fragments-of-glory-babylon-02-hammurabi-court.webp',
      sources: [
        {
          src: '/art/fragments-of-glory-babylon-02-hammurabi-court-1408.webp',
          width: 1408,
        },
        {
          src: '/art/fragments-of-glory-babylon-02-hammurabi-court.webp',
          width: 2816,
        },
      ],
      alt: 'A royal court in sunlight: a king sits on a stepped dais while scribes, guards and petitioners stand before him among tall painted columns.',
      palette: ['#3b2f22', '#c79a5b', '#efd9a8'],
    },
    focus: {
      x: 0.55,
      y: 0.5,
    },
    hotspots: [
      {
        id: 'royal-seat',
        label: 'The royal seat',
        description:
          "Kings acted as the highest judge. Hammurabi's laws were carved on stone so that people could see and hear them.",
        x: 0.55,
        y: 0.42,
        zoom: 2.6,
      },
      {
        id: 'tablet-reader',
        label: 'The reader',
        description:
          'Officials and scribes read out and recorded decisions, writing in cuneiform on clay.',
        x: 0.72,
        y: 0.4,
        zoom: 2.6,
      },
      {
        id: 'petitioners',
        label: 'The petitioners',
        description:
          'People brought disputes about land, debts and contracts to be settled.',
        x: 0.25,
        y: 0.72,
        zoom: 2.4,
      },
    ],
  },
  {
    id: 'scribes-stars',
    chapterNumber: 3,
    chapter: 'Chapter Three',
    title: 'Scribes Beneath the Stars',
    summary:
      'In lamp-lit workshops, scribes copied tablets and kept records, while astronomers watched the night sky. Babylonian skywatchers kept careful observations for centuries.',
    artwork: {
      kind: 'image',
      src: '/art/fragments-of-glory-babylon-03-scribes-stars.webp',
      sources: [
        {
          src: '/art/fragments-of-glory-babylon-03-scribes-stars-1408.webp',
          width: 1408,
        },
        {
          src: '/art/fragments-of-glory-babylon-03-scribes-stars.webp',
          width: 2816,
        },
      ],
      alt: 'A warm lamp-lit scribal workshop with shelves of clay tablets, two scribes writing at a table and an observer under a night sky seen through a lattice window.',
      palette: ['#0f1a33', '#8a5a2e', '#e3b25f'],
    },
    focus: {
      x: 0.35,
      y: 0.5,
    },
    hotspots: [
      {
        id: 'star-window',
        label: 'The night sky',
        description:
          'Babylonian astronomers recorded the movements of the Moon and planets over many centuries.',
        x: 0.44,
        y: 0.14,
        zoom: 2.6,
      },
      {
        id: 'tablet-desk',
        label: "The scribes' desk",
        description:
          'Scribes pressed wedge-shaped cuneiform signs into damp clay with a reed stylus.',
        x: 0.19,
        y: 0.62,
        zoom: 2.6,
      },
      {
        id: 'night-observer',
        label: 'The observer',
        description:
          'Sky observations were written down and used to keep track of months and festivals.',
        x: 0.48,
        y: 0.55,
        zoom: 2.6,
      },
    ],
  },
  {
    id: 'revival-city',
    chapterNumber: 4,
    chapter: 'Chapter Four',
    title: 'The City Reborn',
    summary:
      'In the late 7th and 6th centuries BCE, the Neo-Babylonian kings rebuilt Babylon on a grand scale, with new walls, temples and gates.',
    artwork: {
      kind: 'image',
      src: '/art/fragments-of-glory-babylon-04-revival-city.webp',
      sources: [
        {
          src: '/art/fragments-of-glory-babylon-04-revival-city-1408.webp',
          width: 1408,
        },
        {
          src: '/art/fragments-of-glory-babylon-04-revival-city.webp',
          width: 2816,
        },
      ],
      alt: 'A city under construction in warm daylight: workers, ox carts and scaffolding in front of a blue glazed gate, with a stepped temple tower in the distance.',
      palette: ['#c8b79a', '#b46a3f', '#243a66'],
    },
    focus: {
      x: 0.6,
      y: 0.5,
    },
    hotspots: [
      {
        id: 'far-ziggurat',
        label: 'The stepped temple',
        description:
          "Babylon's great temple tower dominated the skyline. It is often linked with the story of the Tower of Babel.",
        x: 0.47,
        y: 0.2,
        zoom: 2.6,
      },
      {
        id: 'rising-gate',
        label: 'The gate under construction',
        description: 'Scaffolds and cranes show a city in the middle of a building boom.',
        x: 0.73,
        y: 0.42,
        zoom: 2.6,
      },
      {
        id: 'builders',
        label: 'The builders',
        description:
          'Bricklayers, carters and labourers did the work. Babylon was built largely of mud brick and baked brick.',
        x: 0.64,
        y: 0.72,
        zoom: 2.6,
      },
    ],
  },
  {
    id: 'ishtar-gate',
    chapterNumber: 5,
    chapter: 'Chapter Five',
    title: 'The Ishtar Gate',
    summary:
      'Built around 575 BCE under Nebuchadnezzar II, the gate was faced with glazed blue brick and decorated with animals.',
    artwork: {
      kind: 'image',
      src: '/art/fragments-of-glory-babylon-05-ishtar-gate.webp',
      sources: [
        {
          src: '/art/fragments-of-glory-babylon-05-ishtar-gate-1408.webp',
          width: 1408,
        },
        {
          src: '/art/fragments-of-glory-babylon-05-ishtar-gate.webp',
          width: 2816,
        },
      ],
      alt: 'Golden evening light on a monumental blue gate decorated with lions, with a crowd of robed people gathered on the paved Processional Way.',
      palette: ['#16356b', '#c89a3c', '#f1d594'],
    },
    focus: {
      x: 0.5,
      y: 0.5,
    },
    hotspots: [
      {
        id: 'lion-reliefs',
        label: 'The lion reliefs',
        description:
          'Lions were linked with the goddess Ishtar. The gate also shows bulls and dragon-like creatures.',
        x: 0.38,
        y: 0.37,
        zoom: 2.6,
      },
      {
        id: 'gate-arch',
        label: 'The gate arch',
        description:
          'Beyond the gate ran the Processional Way, used for religious festivals.',
        x: 0.52,
        y: 0.45,
        zoom: 2.6,
      },
      {
        id: 'procession',
        label: 'The procession',
        description:
          'Ceremonial processions carried statues of the gods through the city at festival time.',
        x: 0.74,
        y: 0.75,
        zoom: 2.4,
      },
    ],
  },
  {
    id: 'royal-gardens',
    chapterNumber: 6,
    chapter: 'Chapter Six',
    title: 'The Royal Gardens',
    summary:
      'Palace courtyards with water, shade and flowers. Later writers described famous hanging gardens, but whether they stood in Babylon is still debated.',
    artwork: {
      kind: 'image',
      src: '/art/fragments-of-glory-babylon-06-royal-gardens.webp',
      sources: [
        {
          src: '/art/fragments-of-glory-babylon-06-royal-gardens-1408.webp',
          width: 1408,
        },
        {
          src: '/art/fragments-of-glory-babylon-06-royal-gardens.webp',
          width: 2816,
        },
      ],
      alt: 'Twilight in a palace garden with a long reflecting pool, lantern-lit walkways, palm trees and a glowing terraced palace in the distance.',
      palette: ['#101a3a', '#c0703a', '#2a6e5c'],
    },
    focus: {
      x: 0.55,
      y: 0.5,
    },
    hotspots: [
      {
        id: 'palace-terraces',
        label: 'The palace terraces',
        description:
          'Stepped terraces and lamplight give a sense of royal life after dusk.',
        x: 0.7,
        y: 0.25,
        zoom: 2.6,
      },
      {
        id: 'lantern-walk',
        label: 'The lantern walk',
        description: 'Oil lamps lit the shaded walkways in the evening.',
        x: 0.1,
        y: 0.4,
        zoom: 2.6,
      },
      {
        id: 'garden-pool',
        label: 'The garden pool',
        description:
          'Water channels cooled the gardens. Bringing water to them was a major engineering task.',
        x: 0.22,
        y: 0.78,
        zoom: 2.4,
      },
    ],
  },
  {
    id: 'city-walls-pressure',
    chapterNumber: 7,
    chapter: 'Chapter Seven',
    title: 'The City Under Pressure',
    summary:
      "Babylon's massive walls protected a rich city, but by the 6th century BCE it faced growing political and military pressure.",
    artwork: {
      kind: 'image',
      src: '/art/fragments-of-glory-babylon-07-city-walls-pressure.webp',
      sources: [
        {
          src: '/art/fragments-of-glory-babylon-07-city-walls-pressure-1408.webp',
          width: 1408,
        },
        {
          src: '/art/fragments-of-glory-babylon-07-city-walls-pressure.webp',
          width: 2816,
        },
      ],
      alt: 'A tense dusk below the great walls of a fortified city, with townspeople, a cart, a guard and storm clouds gathering over the river plain.',
      palette: ['#2a2430', '#b9763a', '#7e93ad'],
    },
    focus: {
      x: 0.3,
      y: 0.5,
    },
    hotspots: [
      {
        id: 'city-walls',
        label: 'The city walls',
        description:
          "Ancient writers admired the size of Babylon's walls, which enclosed fields as well as buildings.",
        x: 0.2,
        y: 0.38,
        zoom: 2.6,
      },
      {
        id: 'gathering-storm',
        label: 'The gathering storm',
        description:
          "The storm clouds hint at the rising tension that came before the end of Babylon's independence.",
        x: 0.6,
        y: 0.15,
        zoom: 2.4,
      },
      {
        id: 'distant-plain',
        label: 'The river plain',
        description:
          'Beyond the walls, the river valley fed the city and carried both trade and travellers.',
        x: 0.76,
        y: 0.58,
        zoom: 2.6,
      },
    ],
  },
  {
    id: 'political-transition',
    chapterNumber: 8,
    chapter: 'Chapter Eight',
    title: 'Political Transition and Fall',
    summary:
      'As Babylon moved through a period of political transition, royal processions, anxious citizens and watchful guards reflected the pressure gathering around the city.',
    artwork: {
      kind: 'image',
      src: '/art/fragments-of-glory-babylon-08-political-transition.webp',
      sources: [
        {
          src: '/art/fragments-of-glory-babylon-08-political-transition-1408.webp',
          width: 1408,
        },
        {
          src: '/art/fragments-of-glory-babylon-08-political-transition.webp',
          width: 2816,
        },
      ],
      alt: 'A tense blue-hour Babylonian city during political transition, with a torchlit gate, departing royal procession, guards, messengers and storm clouds opening to amber light.',
      palette: ['#17264b', '#a35c3c', '#d19a54'],
    },
    focus: {
      x: 0.5,
      y: 0.5,
    },
    hotspots: [
      {
        id: 'torchlit-gate',
        label: 'The torchlit gate',
        description:
          'The city gate became a threshold between the protected life of Babylon and the uncertainty beyond its walls.',
        x: 0.52,
        y: 0.35,
        zoom: 2.5,
      },
      {
        id: 'departing-procession',
        label: 'The departing procession',
        description:
          'Royal processions carried messages, symbols and authority through the city during moments of change.',
        x: 0.7,
        y: 0.68,
        zoom: 2.5,
      },
      {
        id: 'watchful-guards',
        label: 'The watchful guards',
        description:
          'Guards watched the roads and walls as political pressure gathered around the city.',
        x: 0.23,
        y: 0.66,
        zoom: 2.5,
      },
    ],
  },
  {
    id: 'ruins-legacy',
    chapterNumber: 9,
    chapter: 'Chapter Nine',
    title: 'Ruins, Memory, and Legacy',
    summary:
      'After its fall, Babylon slowly faded into mounds of brick and sand, yet its writing, learning and stories were remembered for thousands of years.',
    artwork: {
      kind: 'image',
      src: '/art/fragments-of-glory-babylon-09-ruins-legacy.webp',
      sources: [
        { src: '/art/fragments-of-glory-babylon-09-ruins-legacy-1408.webp', width: 1408 },
        { src: '/art/fragments-of-glory-babylon-09-ruins-legacy.webp', width: 2816 },
      ],
      alt: 'Golden-hour view over a quiet desert plain of eroded mud-brick ruins, with a cobalt-blue glazed brick wall and a cracked clay tablet in the foreground and a distant lone traveller.',
      palette: ['#4a3426', '#d98a3d', '#f0c27a'],
    },
    focus: { x: 0.65, y: 0.5 },
    hotspots: [
      {
        id: 'glazed-wall',
        label: 'The glazed wall',
        description:
          'Glazed brick was used for the grandest gates and walls. Fragments of it survive in excavations and museums today.',
        x: 0.84,
        y: 0.4,
        zoom: 2.4,
      },
      {
        id: 'clay-tablet',
        label: 'The clay tablet',
        description:
          'Thousands of cuneiform tablets survive. They are our main source for Babylonian history, law and science.',
        x: 0.64,
        y: 0.88,
        zoom: 2.6,
      },
      {
        id: 'eroded-mounds',
        label: 'The eroded mounds',
        description:
          "Babylon's ruins lie in what is now Iraq, and the site is listed as a UNESCO World Heritage Site.",
        x: 0.57,
        y: 0.49,
        zoom: 2.6,
      },
    ],
  },
] satisfies unknown[];

/** Chapters that exist in the story but do not have final artwork yet. */
const rawPending = [] satisfies unknown[];

// Validating at module load catches data mistakes during development and CI.
export const scenes: Scene[] = sceneListSchema.parse(rawScenes);
export const pendingChapters: PendingChapter[] =
  pendingChapterListSchema.parse(rawPending);
