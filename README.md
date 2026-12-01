# Fragments of Glory

<p align="center">
  <strong>A cinematic journey through ancient Babylon</strong><br />
  Original historical-inspired artwork, immersive camera movement, and interactive storytelling.
</p>

<p align="center">
  <a href="https://fragments-of-glory-lamiakajal-client.vercel.app">Live Website</a> ·
  <a href="https://github.com/lamiakajal/fragments-of-glory-client">Client Repository</a> ·
  <a href="https://github.com/lamiakajal/fragments-of-glory-server">Server Repository</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15-black?logo=next.js" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white" alt="TypeScript strict mode" />
  <img src="https://img.shields.io/badge/GSAP-cinematic%20motion-88CE02?logo=greensock&logoColor=111" alt="GSAP" />
  <img src="https://img.shields.io/badge/license-project%20owned%20by%20Lamia%20Kajal- C9A45C" alt="Project ownership" />
</p>

![Fragments of Glory intro gallery](docs/media/intro-gallery.webp)

## Overview

**Fragments of Glory** is a responsive cinematic web experience about ancient Babylon. It is designed to feel like travelling through a living historical painting rather than clicking through a conventional slideshow.

The viewer begins inside a framed gallery composition, then enters a sequence of illustrated scenes. Each scene supports camera travel, hotspot-focused exploration, ambient motion, chapter navigation, mouse interaction, touch gestures, and an automatic cinematic journey.

> The artwork is original historical-inspired artwork. This project is not an exact reconstruction of a museum object, film, game, book, or existing website.

## Preview

### Live website

Visit the deployed client: **[fragments-of-glory-lamiakajal-client.vercel.app](https://fragments-of-glory-lamiakajal-client.vercel.app)**

### Cinematic preview montage

<video src="docs/media/preview-montage.mp4" controls muted loop playsinline width="100%">
  Your browser does not support embedded video. [Download the preview video](docs/media/preview-montage.mp4).
</video>

![Animated cinematic preview](docs/media/preview-montage.gif)

### Stage view

![Fragments of Glory cinematic stage](docs/media/stage-view.webp)

## Product goals

- Make the viewer feel as if the camera is entering and travelling through a historical painting.
- Encourage exploration from the first screen to the final chapter.
- Keep the experience responsive on desktop, tablet, and mobile screens.
- Preserve accessible keyboard navigation and reduced-motion behavior.
- Keep the client and server as two separate repositories.

## Highlights

- Gallery-style intro with gilt frame, atmospheric overlay, and first-scene artwork.
- Automatic cinematic journey after **Begin the journey**.
- Accessible **Pause journey / Continue journey** control.
- GSAP-powered fly-in, camera travel, focus transitions, ambient drift, dust, and caption reveals.
- Mouse drag to pan the artwork.
- Wheel and trackpad zoom centered around the pointer.
- Touch swipe navigation and touch-friendly hotspot controls.
- Glowing points of interest with contextual detail panels.
- Artwork thumbnail chapter navigation, including a clearly marked pending Chapter Eight.
- Responsive minimap showing the current camera rectangle.
- Keyboard controls, semantic buttons, visible focus states, and screen-reader announcements.
- Reduced-motion support for visitors who prefer less animation.
- Local scene fallback when the optional API is unavailable.
- SEO metadata, canonical URL, Open Graph image, sitemap, and robots configuration.

## Story chapters

| Chapter | Scene                         | Status          |
| ------: | ----------------------------- | --------------- |
|       1 | The River City                | Ready           |
|       2 | The Court of Hammurabi        | Ready           |
|       3 | Scribes Beneath the Stars     | Ready           |
|       4 | The City Reborn               | Ready           |
|       5 | The Ishtar Gate               | Ready           |
|       6 | The Royal Gardens             | Ready           |
|       7 | The City Under Pressure       | Ready           |
|       8 | Political Transition and Fall | Artwork pending |
|       9 | Ruins, Memory, and Legacy     | Ready           |

## Interaction guide

| Input                            | Action                                                       |
| -------------------------------- | ------------------------------------------------------------ |
| Begin the journey                | Starts the cinematic viewer and automatic journey            |
| Pause journey / Continue journey | Pauses or resumes automatic camera travel                    |
| Mouse drag                       | Pan across the current artwork                               |
| Mouse wheel / trackpad           | Zoom in or out around the pointer                            |
| Glowing hotspot                  | Travel to a point of interest and open its detail panel      |
| Left / Right arrow               | Move between scenes                                          |
| Escape                           | Clear the current hotspot focus and return to the wider view |
| Touch swipe                      | Move between scenes on touch devices                         |
| Chapter thumbnail                | Jump directly to a chapter                                   |

The experience respects `prefers-reduced-motion`. When reduced motion is enabled, decorative animation and camera transitions are minimized or made instant.

## Technology stack

- Next.js 15 App Router
- React 19
- TypeScript with strict checking
- GSAP for camera motion and cinematic transitions
- Zod for scene-data validation
- Vitest and Testing Library for unit/component tests
- Playwright for browser smoke tests
- ESLint and Prettier for code quality
- WebP artwork with responsive source selection

## Repository architecture

Client and server are intentionally separate repositories:

```text
fragments-of-glory-client/
├── public/
│   ├── art/                 # Babylon scene artwork
│   ├── og-image.jpg         # Social sharing image
│   └── manus-routes.json    # Page route manifest
├── src/
│   ├── app/                 # Next.js routes, metadata, sitemap, robots
│   ├── components/          # Cinematic viewer and artwork components
│   ├── data/                # Local scene definitions
│   ├── hooks/               # Accessibility and motion hooks
│   └── lib/                 # Camera maths, navigation, schemas, API helpers
├── tests/e2e/               # Playwright browser tests
└── README.md

fragments-of-glory-server/
├── src/                     # Separate API and scene-data service
├── tests/                   # Server tests
└── README.md
```

The client can run independently with local scene data. When configured, it requests scene data from the separate server and validates the response before using it.

## Local development

### Requirements

- Node.js 20.11 or newer
- npm 10 or newer
- Git

### Install and run the client

```bash
git clone https://github.com/lamiakajal/fragments-of-glory-client.git
cd fragments-of-glory-client
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Optional server

The API is maintained separately:

```bash
git clone https://github.com/lamiakajal/fragments-of-glory-server.git
cd fragments-of-glory-server
npm install
npm run dev
```

The client reads `NEXT_PUBLIC_API_BASE_URL` when an API connection is required. If the server is unavailable, invalid, or too slow, the client safely falls back to local scene data.

## Available commands

| Command                | Purpose                                           |
| ---------------------- | ------------------------------------------------- |
| `npm run dev`          | Start the development server                      |
| `npm run build`        | Create a production build                         |
| `npm run start`        | Run the production build                          |
| `npm run lint`         | Run ESLint                                        |
| `npm run format`       | Format the project with Prettier                  |
| `npm run format:check` | Check formatting without changing files           |
| `npm run typecheck`    | Run TypeScript without emitting files             |
| `npm run test`         | Run Vitest unit and component tests               |
| `npm run test:e2e`     | Run Playwright browser tests                      |
| `npm run check`        | Run formatting, lint, typecheck, tests, and build |

## Environment variables

Copy `.env.example` to `.env.local` for local development. Never commit real secrets.

| Variable                   | Purpose                           |
| -------------------------- | --------------------------------- |
| `NEXT_PUBLIC_SITE_URL`     | Canonical public website URL      |
| `NEXT_PUBLIC_API_BASE_URL` | Optional separate server base URL |

Only browser-safe public values should use the `NEXT_PUBLIC_` prefix.

## Artwork pipeline

Artwork files live in `public/art/`. Each ready scene has a full-resolution WebP file and a smaller 1408px WebP variant. The viewer selects an appropriate source for the current screen size.

To complete Chapter Eight:

1. Add a native 16:9 WebP artwork file and its 1408px variant.
2. Move the chapter from `pendingChapters` into the scene data in `src/data/scenes.ts`.
3. Add its palette, focus point, hotspots, title, and description.
4. Mirror the scene-data update in the separate server repository.
5. Run `npm run check`.

## Quality and accessibility

The project includes:

- Strict TypeScript and schema validation.
- Automated unit and component coverage.
- Browser smoke-test support through Playwright.
- Keyboard-reachable controls and real semantic buttons.
- Visible focus outlines.
- Descriptive artwork alternatives.
- Screen-reader scene announcements.
- Focus restoration when a detail panel closes.
- Reduced-motion support.
- No secrets committed to the repository.

## Deployment

The client is a standard Next.js application and can be deployed to Vercel or another Node-compatible host.

Before production deployment:

1. Set `NEXT_PUBLIC_SITE_URL` to the final public URL.
2. Set `NEXT_PUBLIC_API_BASE_URL` only when the separate server is deployed and reachable.
3. Run `npm run check`.
4. Confirm the live site, sitemap, robots file, social preview, mobile layout, and reduced-motion behavior.
5. Keep the client and server deployment configuration separate.

## Git workflow

Use focused branches and pull requests:

```bash
git checkout -b fix/cinematic-interactions
git add .
git commit -m "fix(client): improve cinematic scene exploration"
git push -u origin fix/cinematic-interactions
```

Open a pull request into `main` and wait for CI to complete before merging.

## Ownership and credits

Created and owned by **Lamia Kajal**.

- Website: [fragments-of-glory-lamiakajal-client.vercel.app](https://fragments-of-glory-lamiakajal-client.vercel.app)
- GitHub: [github.com/lamiakajal](https://github.com/lamiakajal)
- Client repository: [fragments-of-glory-client](https://github.com/lamiakajal/fragments-of-glory-client)
- Server repository: [fragments-of-glory-server](https://github.com/lamiakajal/fragments-of-glory-server)

The visual direction and artwork were prepared specifically for this project. Historical descriptions should be reviewed by a subject-matter expert before being presented as academic or archaeological fact.

## License

This project is privately owned by Lamia Kajal. Do not redistribute the source code, artwork, or project assets without written permission from the owner.
