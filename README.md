# Fragments of Glory — Client

A responsive, cinematic historical web experience created by **Lamia Kajal**.

> Status: **Phase 3 — server connection.** The cinematic viewer works; scenes now load from the server when available and fall back to local data.
> All artwork and text are **PLACEHOLDER — NOT FINAL MEDIA**.

This repository contains the website only. The API lives in a separate repository:
[`fragments-of-glory-server`](https://github.com/lamiakajal/fragments-of-glory-server).
The client works with local scene data, even when the server is offline.

## Features (current)

- Intro screen and a scene/chapter viewer with a camera-style zoom and pan (GSAP timelines)
- Hotspots that zoom the camera to a point of interest and open a detail panel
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

| Input    | Action                                                                                  |
| -------- | --------------------------------------------------------------------------------------- |
| Mouse    | Click a glowing hotspot to zoom in; use the chapter buttons to change scene             |
| Keyboard | Left/Right arrows change scene, Escape zooms out, Tab reaches hotspots, Enter opens one |
| Touch    | Swipe left/right to change scene, tap a hotspot                                         |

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

## Replacing placeholder media

1. Put final artwork in `public/`.
2. In `src/data/scenes.ts`, set the scene's `artwork.kind` to `'image'` and `src` to the file path.
3. Use a 16:9 image. Hotspot positions (`x`, `y`, from 0 to 1) are measured on the visible frame, so re-check them after swapping artwork.
4. Replace `public/og-placeholder.svg` with a final 1200×630 preview image and update `ogImage` in `src/lib/siteConfig.ts` if the file name changes.

## Git workflow

Work on a branch (for example `chore/EXP-001-client-foundation`), push it, and open a pull request into `main`. CI runs formatting, lint, typecheck, tests and build on every pull request.

## Deployment notes

The site is a standard Next.js app. Hosting, domain and environment variables are configured by the owner. Set `NEXT_PUBLIC_SITE_URL` to the final domain before launch.

## Accessibility notes

Visible focus outlines, semantic headings, reduced-motion support, and text alternatives for artwork. Everything is reachable by keyboard, hotspots are real buttons with labels, focus returns to the hotspot when the detail panel closes, and scene changes are announced to screen readers.

## Troubleshooting

- **`npm run lint` reports formatting differences:** run `npm run format`.
- **Playwright cannot find a browser:** run `npx playwright install`.
- **Port 3000 is busy:** run `npm run dev -- -p 3001`.

## Screenshots, GIF and video

PLACEHOLDER — NOT FINAL MEDIA. Final screenshots, a GIF and a demo video will be added when the experience is complete.

## Credits

Created and owned by **Lamia Kajal** — https://github.com/lamiakajal
