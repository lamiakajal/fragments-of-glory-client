/**
 * Central site configuration.
 *
 * The final domain is not decided yet, so nothing in the app hard-codes it.
 * Set NEXT_PUBLIC_SITE_URL once the domain is ready.
 */
const DEFAULT_SITE_URL = 'http://localhost:3000';

function resolveSiteUrl(raw: string | undefined): string {
  if (!raw) return DEFAULT_SITE_URL;
  try {
    // Normalising through URL removes accidental trailing slashes and paths.
    return new URL(raw).origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export const siteConfig = {
  name: 'Fragments of Glory',
  description:
    'A cinematic journey through ancient Babylon, told in original painted scenes. Created by Lamia Kajal.',
  url: resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
  locale: 'en_US',
  creator: {
    name: 'Lamia Kajal',
    github: 'https://github.com/lamiakajal',
  },
  // Search terms people may use to find the creator and the project.
  keywords: [
    'Fragments of Glory',
    'Lamia Kajal',
    'Lamia Kajal.com',
    'cinematic history',
    'interactive history',
  ],
  // 1200x630 social preview, cropped from the Ishtar Gate scene.
  ogImage: '/og-image.jpg',
  // Read from the environment so no production URL is ever hard-coded.
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? '',
} as const;

export type SiteConfig = typeof siteConfig;
