import { z } from 'zod';

// Positions are fractions of the artwork (0 = left/top, 1 = right/bottom),
// so hotspots keep working when the final artwork has a different resolution.
const fraction = z.number().min(0).max(1);

// Artwork may now arrive from the server, so only site paths and https URLs
// are accepted. This blocks other schemes such as javascript: links.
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

export const sceneSchema = z.object({
  id: z.string().min(1),
  chapter: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  artwork: z.object({
    // 'placeholder' artwork is generated from the palette until final art exists.
    kind: z.enum(['placeholder', 'image']),
    src: artworkSrc.optional(),
    alt: z.string().min(1),
    palette: z.tuple([z.string(), z.string(), z.string()]),
  }),
  hotspots: z.array(hotspotSchema),
});

export const sceneListSchema = z.array(sceneSchema).min(1);

export type Hotspot = z.infer<typeof hotspotSchema>;
export type Scene = z.infer<typeof sceneSchema>;
