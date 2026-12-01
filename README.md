# Fragments of Glory — Client

A responsive, cinematic historical web experience created by **Lamia Kajal**.

> Status: **Babylon artwork integrated.** Eight scenes are live in the viewer. Chapter Eight is still pending and is clearly marked.

This repository contains the website only. The API lives in a separate repository:
[`fragments-of-glory-server`](https://github.com/lamiakajal/fragments-of-glory-server).
The client works with local scene data, even when the server is offline.

## Features (current)

- Intro screen and a scene/chapter viewer with a camera-style zoom and pan (GSAP timelines)
- Hotspots that zoom the camera to a point of interest and open a detail panel
- Guided tour: the camera visits each point of interest and then the next scene by itself
- Depth and motion: a slow ambient drift, gentle mouse parallax, a fly-in on every new scene and floating dust (all disabled for reduced motion)
- Keyboard, mouse, touch and swipe controls, plus a minimap
- Reduced-motion support, loading and error states

- Next.js App Router with strict TypeScript
- Central `siteConfig` for name, URL, SEO and social metadata
- Local scene data validated with Zod
- Canonical URL, Open Graph, Twitter card, `robots.txt` and `sitemap.xml`
- Reduced-motion and visible keyboard focus styles
- Unit and component tests (Vitest), browser smoke tests (Playwright)
- CI on GitHub Actions

## Technology stack

Next.js, React, TypeScript, Zod, Vitest, Playwright, ESLint, Prettier.
GSAP drives the camera and transitions.

## Local setup

Requires Node.js 20.11 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Commands

| Command                | Purpose                                                 |
| ---------------------- | ------------------------------------------------------- |
| `npm run dev`          | Start the development server                            |
| `npm test`             | Run unit and component tests                            |
| `npm run test:e2e`     | Run browser tests (first run: `npx playwright install`) |
| `npm run lint`         | Lint the code                                           |
| `npm run format`       | Format all files                                        |
| `npm run format:check` | Check formatting                                        |
| `npm run typecheck`    | Type-check without emitting files                       |
| `npm run build`        | Production build                                        |
| `npm run check`        | Format check, lint, typecheck, tests and build          |

## Server connection

If `NEXT_PUBLIC_API_BASE_URL` is set, the home page asks `GET /api/v1/scenes` for scene data (waiting at most 2.5 seconds, cached for 60 seconds). The response is validated with the same schema as the local data. If the variable is empty, the server is offline, it is slow, or the data is invalid, the site quietly uses the local scenes in `src/data/scenes.ts`. Visitors never see an error because of the server.

The API URL is only ever read from the environment, never hard-coded.

## Controls

| Input       | Action                                                                                                              |
| ----------- | ------------------------------------------------------------------------------------------------------------------- |
| Mouse       | Click a glowing hotspot to zoom in; use the chapter buttons to change scene                                         |
| Keyboard    | Left/Right arrows change scene, Escape zooms out, Tab reaches hotspots, Enter opens one                             |
| Guided tour | Press "Guided tour" (top left). Any key, click or swipe hands control back to you. Hidden when reduced motion is on |
| Touch       | Swipe left/right to change scene, tap a hotspot                                                                     |

With reduced motion enabled in the operating system, all transitions are instant.

## Environment variables

| Name                       | Purpose                                    |
| -------------------------- | ------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL`     | Public site URL (domain is not final yet)  |
| `NEXT_PUBLIC_API_BASE_URL` | Server base URL, used from Phase 3 onwards |

Never commit real secrets. `.env.local` is ignored by Git.

## Architecture

```text
src/
  app/          Next.js routes, layout, loading/error pages, robots, sitemap
  components/   Experience (viewer) and Artwork
  hooks/        usePrefersReducedMotion
  lib/          Camera maths, navigation reducer, swipe detection, siteConfig, schema
  data/         Local scene data (validated at load)
tests/e2e/      Playwright tests
```

## Artwork

The scene backgrounds are original, historical-inspired artwork (not museum photographs and not exact reconstructions). They live in `public/art/`:

| Scene id              | Title                     |
| --------------------- | ------------------------- |
| `river-city`          | The River City            |
| `hammurabi-court`     | The Court of Hammurabi    |
| `scribes-stars`       | Scribes Beneath the Stars |
| `revival-city`        | The City Reborn           |
| `ishtar-gate`         | The Ishtar Gate           |
| `royal-gardens`       | The Royal Gardens         |
| `city-walls-pressure` | The City Under Pressure   |
| `ruins-legacy`        | Ruins, Memory, and Legacy |

Each scene has two WebP files: the full 2816 px image and a 1408 px version (`-1408.webp`). The browser picks the smaller one on small screens. The original PNG files are about 7 MB each, so they are kept out of the website on purpose.

**Pending chapter:** _Political Transition and Fall_ (Chapter Eight) has no artwork yet. It appears as a dashed, disabled chapter button and is listed in `pendingChapters` in `src/data/scenes.ts`. No other image is reused for it.

**Note on Chapter Nine:** this scene was prepared from a lower-resolution draft (cropped to 16:9, recoloured and enlarged), so it is a little softer than the others. Replace it with a native high-resolution painting when one is available, using the same file names.

### Adding the pending scene later

1. Convert the new image to WebP (full size and a 1408 px version) and put both in `public/art/`.
2. Move the chapter from `rawPending` into `rawScenes` (keep its `chapterNumber`) in `src/data/scenes.ts`, with `artwork`, `focus` and `hotspots`.
3. Make the same change in the server repository's `src/data/scenes.ts`.
4. Run `npm test`. A test checks that every image path in the data exists in `public/art/`.

### How cropping works

All artwork is 16:9. The viewer scales it like `object-fit: cover`, so it is never stretched. On a screen narrower than 16:9 (phones, tablets, many laptops) the sides are cropped. `focus` in each scene decides which part stays visible. Hotspot `x` and `y` are fractions of the whole artwork, so they stay on the right object at every size. When some hotspots are cropped off-screen, a "Points of interest" button list appears so they stay reachable.

The social preview image is `public/og-image.jpg` (1200×630, cropped from the Ishtar Gate scene).

## Git workflow

Work on a branch (for example `chore/EXP-001-client-foundation`), push it, and open a pull request into `main`. CI runs formatting, lint, typecheck, tests and build on every pull request.

## Deployment notes

The site is a standard Next.js app. Hosting, domain and environment variables are configured by the owner. Set `NEXT_PUBLIC_SITE_URL` to the final domain before launch.

## Accessibility notes

Visible focus outlines, semantic headings, reduced-motion support, and descriptive text alternatives for every scene image. Everything is reachable by keyboard, hotspots are real buttons with labels, focus returns to the hotspot when the detail panel closes, and scene changes are announced to screen readers.

## Troubleshooting

- **`npm run lint` reports formatting differences:** run `npm run format`.
- **Playwright cannot find a browser:** run `npx playwright install`.
- **Port 3000 is busy:** run `npm run dev -- -p 3001`.

## Screenshots, GIF and video

PLACEHOLDER — NOT FINAL MEDIA. Final screenshots, a GIF and a demo video will be added when the experience is complete.

## Credits

Created and owned by **Lamia Kajal** — https://github.com/lamiakajal

The scene artwork is original generated artwork prepared for this project. It is historical-inspired and should not be presented as an archaeological reconstruction. The short descriptive texts are original and should be reviewed for historical accuracy before launch.
