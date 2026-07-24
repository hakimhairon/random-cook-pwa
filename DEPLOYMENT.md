# Deployment — Random Cook PWA

## Live site

- **URL:** https://hakimhairon.github.io/random-cook-pwa/
- **Repository:** https://github.com/hakimhairon/random-cook-pwa (public)
- **Host:** GitHub Pages (HTTPS enforced)
- **Source branch:** `gh-pages` (built assets), app source on `main`

## Architecture

Local-first PWA. All data (dishes, recipes, draws, cooking sessions, history,
XP/achievements/streak, settings) is stored on-device in IndexedDB. There is no
backend and no account; the site is a static bundle served by GitHub Pages.

- Vite `base` is `/random-cook-pwa/` so assets resolve under the Pages subpath.
- React Router uses `basename = import.meta.env.BASE_URL` for correct client routing.
- `404.html` is a copy of `index.html` so deep links resolve to the SPA on refresh.
- A service worker (`sw.js`, Workbox) precaches the app shell for offline use.

## How it was deployed

1. `npm install` (pinned dependencies).
2. Validation: `npx tsc -b --noEmit`, `npx vitest run` (55 tests), `npx eslint .`.
3. `npx vite build` → `dist/` (+ generated `sw.js`, `manifest.webmanifest`).
4. `cp dist/index.html dist/404.html` for SPA deep-link fallback.
5. Source committed and pushed to `main`; `dist/` published to `gh-pages` via a git worktree.
6. Pages enabled on `gh-pages` (root) using the authenticated GitHub CLI.

## Redeploy after changes

From the project directory:

```bash
npm run build
cp dist/index.html dist/404.html

# publish the build to gh-pages
rm -rf /tmp/rc-ghpages
git worktree add /tmp/rc-ghpages gh-pages
rm -rf /tmp/rc-ghpages/*
cp -R dist/. /tmp/rc-ghpages/
touch /tmp/rc-ghpages/.nojekyll
( cd /tmp/rc-ghpages && git add -A && git commit -m "Deploy update" && git push )
git worktree remove /tmp/rc-ghpages
```

Also push source changes to `main` with `git push`.

## Verified after deploy

- App HTML, `manifest.webmanifest`, `sw.js`, main JS bundle, and icons all return HTTP 200.
- Correct content types (`application/manifest+json`, `application/javascript`).
- Deep links serve the app shell (Pages returns 404 status but the SPA renders).

## Notes and limitations

- GitHub Pages returns a 404 HTTP status for unknown paths while serving `404.html`;
  the SPA then renders the correct route client-side. This is expected on Pages.
- The repository is public because GitHub Pages branch hosting is used on the free tier.
- To use a custom domain, add a `CNAME` file to the `gh-pages` branch and configure DNS.
- No analytics, tracking, or third-party data transmission is included.
