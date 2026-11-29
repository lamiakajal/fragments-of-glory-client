# Fragments of Glory — Client

A responsive, cinematic historical web experience created by **Lamia Kajal**.

> Status: **Phase 1 — foundation.** The cinematic scene viewer is built in Phase 2.
> All artwork and text are **PLACEHOLDER — NOT FINAL MEDIA**.

This repository contains the website only. The API lives in a separate repository:
[`fragments-of-glory-server`](https://github.com/lamiakajal/fragments-of-glory-server).
The client works with local scene data, even when the server is offline.

## Features (current)

- Next.js App Router with strict TypeScript
- Central `siteConfig` for name, URL, SEO and social metadata
- Local scene data validated with Zod
- Canonical URL, Open Graph, Twitter card, `robots.txt` and `sitemap.xml`
- Reduced-motion and visible keyboard focus styles
- Unit and component tests (Vitest), browser smoke tests (Playwright)
- CI on GitHub Actions

## Technology stack

Next.js, React, TypeScript, Zod, Vitest, Playwright, ESLint, Prettier.
GSAP is added in Phase 2 when the first animation is written.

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

## Environment variables

| Name                       | Purpose                                    |
| -------------------------- | ------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL`     | Public site URL (domain is not final yet)  |
| `NEXT_PUBLIC_API_BASE_URL` | Server base URL, used from Phase 3 onwards |

Never commit real secrets. `.env.local` is ignored by Git.

## Architecture

```text
src/
  app/          Next.js routes, layout, robots, sitemap
  components/   UI components
  data/         Local scene data (validated at load)
  lib/          siteConfig and the scene schema
tests/e2e/      Playwright tests
```

## Replacing placeholder media

1. Put final artwork in `public/`.
2. In `src/data/scenes.ts`, set the scene's `artwork.kind` to `'image'` and `src` to the file path.
3. Replace `public/og-placeholder.svg` with a final 1200×630 preview image and update `ogImage` in `src/lib/siteConfig.ts` if the file name changes.

## Git workflow

Work on a branch (for example `chore/EXP-001-client-foundation`), push it, and open a pull request into `main`. CI runs formatting, lint, typecheck, tests and build on every pull request.

## Deployment notes

The site is a standard Next.js app. Hosting, domain and environment variables are configured by the owner. Set `NEXT_PUBLIC_SITE_URL` to the final domain before launch.

## Accessibility notes

Visible focus outlines, semantic headings, reduced-motion support, and text alternatives for artwork. Keyboard, touch and swipe controls arrive with the scene viewer.

## Troubleshooting

- **`npm run lint` reports formatting differences:** run `npm run format`.
- **Playwright cannot find a browser:** run `npx playwright install`.
- **Port 3000 is busy:** run `npm run dev -- -p 3001`.

## Screenshots, GIF and video

PLACEHOLDER — NOT FINAL MEDIA. Final screenshots, a GIF and a demo video will be added when the experience is complete.

## Credits

Created and owned by **Lamia Kajal** — https://github.com/lamiakajal
