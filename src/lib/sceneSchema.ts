import { z } from 'zod';

// Positions are fractions of the whole artwork (0 = left/top, 1 = right/bottom),
// so hotspots keep working when the artwork is shown at any size.
const fraction = z.number().min(0).max(1);

// Artwork may arrive from the server, so only site paths and https URLs are
// accepted. This blocks other schemes such as javascript: links.
const artworkSrc = z
  .string()
  .refine((v) => (v.startsWith('/') && !v.startsWith('//')) || v.startsWith('https://'), {
    message: 'Artwork src must be a site path or an https URL',
  });

export const hotspotSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  description: z.string().min(1),
  x: fraction,
  y: fraction,
  zoom: z.number().min(1).max(6),
});

const artworkSourceSchema = z.object({
  src: artworkSrc,
  width: z.number().int().positive(),
});

export const sceneSchema = z.object({
  id: z.string().min(1),
  // Position in the story, so ready and pending chapters can be shown in order.
  chapterNumber: z.number().int().positive(),
  chapter: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  artwork: z.object({
    // 'placeholder' artwork is generated from the palette until final art exists.
    kind: z.enum(['placeholder', 'image']),
    src: artworkSrc.optional(),
    // Same image at different widths, so small screens download less.
    sources: z.array(artworkSourceSchema).optional(),
    alt: z.string().min(1),
    palette: z.tuple([z.string(), z.string(), z.string()]),
  }),
  // The part of the artwork kept in view when the screen is narrower than 16:9.
  focus: z.object({ x: fraction, y: fraction }).default({ x: 0.5, y: 0.5 }),
  hotspots: z.array(hotspotSchema),
});

// A chapter that is part of the story but has no final artwork yet.
export const pendingChapterSchema = z.object({
  id: z.string().min(1),
  chapterNumber: z.number().int().positive(),
  chapter: z.string().min(1),
  title: z.string().min(1),
  note: z.string().min(1),
});

export const sceneListSchema = z.array(sceneSchema).min(1);
export const pendingChapterListSchema = z.array(pendingChapterSchema);

export type Hotspot = z.infer<typeof hotspotSchema>;
export type Scene = z.infer<typeof sceneSchema>;
export type PendingChapter = z.infer<typeof pendingChapterSchema>;
