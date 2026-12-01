# Deployment guide — Fragments of Glory client

The client is a standard Next.js app and works on its own. The server is optional:
if no API URL is set, or the server is offline, the site uses its built-in scene data.

**Recommended order:** deploy the client first, check it, then deploy the server later if you need it.

## 1. Before you deploy

On the `main` branch, on your own computer:

```bash
git checkout main
git pull
npm install
npm run check
npm run test:e2e
```

`npm run test:e2e` needs browsers once: run `npx playwright install` first.
Do not deploy until `npm run check` passes.

## 2. Environment variables

| Name                       | Value                                                               | Notes                                                                                          |
| -------------------------- | ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`     | The final public address, for example `https://your-domain.example` | Used for the canonical link, sitemap and social preview. Use the real domain once you have it. |
| `NEXT_PUBLIC_API_BASE_URL` | Leave empty for now                                                 | Fill in only when the server is deployed. No trailing path.                                    |

Variables that start with `NEXT_PUBLIC_` are baked in when the site is built.
After changing one, you must redeploy for it to take effect.

Never put passwords, tokens or private keys in these variables.

## 3. Deploy on Vercel (owner-managed)

1. Sign in to Vercel with GitHub and choose **Add New → Project**.
2. Import `lamiakajal/fragments-of-glory-client`.
3. Framework preset: **Next.js** (detected automatically). Leave build settings at their defaults.
4. Add the environment variables above, then press **Deploy**.
5. Open the preview address Vercel gives you and test it (section 5).

Vercel settings change over time. If a screen looks different, follow Vercel's current documentation.

## 4. Domain

1. In Vercel: Project → **Settings → Domains** → add your domain.
2. Vercel shows the DNS records to create. Add them at the company where you bought the domain.
3. Wait until Vercel shows the domain as valid (this can take from minutes to a few hours).
4. Set `NEXT_PUBLIC_SITE_URL` to the final address and **redeploy**.

The site must not claim to be `lamiakajal.com` unless you actually own and use that domain.

## 5. Check after deploying

- [ ] The intro opens, **Begin the journey** works, and all eight ready scenes load their images.
- [ ] Chapter 8 is disabled and marked as pending.
- [ ] Hotspots, arrow keys and swipe work. Test on a real phone, not only on a computer.
- [ ] `/robots.txt` and `/sitemap.xml` open and show the final domain.
- [ ] View the page source: the title, description and `og:image` are present.
- [ ] Paste the address into a chat or social post and check that the preview image appears.
- [ ] Run Lighthouse (Chrome DevTools → Lighthouse) on mobile. Look at Performance and Accessibility.
- [ ] Read every scene and hotspot text once more for historical accuracy.

## 6. Protect the `main` branch (GitHub)

For both repositories: **Settings → Branches → Add branch ruleset (or rule)** for `main`:

- Require a pull request before merging.
- Require status checks to pass, and select the **verify** check from the CI workflow.
- Block force pushes.

If the check name does not appear, open one pull request first so CI runs once.

## 7. Adding the pending scene later

See "Adding the pending scene later" in `README.md`. After merging, Vercel redeploys automatically.

## 8. Troubleshooting

- **Images missing after deploy:** check that the `public/art/*.webp` files were committed (`git status`).
- **Old text or images after an update:** hard refresh with `Ctrl + Shift + R`.
- **Social preview not updating:** platforms cache previews. Use their preview or debug tools to refresh.
- **Site still shows old scenes after the server changed:** the page re-checks the server at most once a minute.
