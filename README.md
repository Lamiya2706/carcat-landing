# CarCat landing

Landing page for [CarCat](https://carcat.app) — Vite + React + TypeScript, with an EN/AZ switch and light/dark mode.

```bash
npm install
npm run dev      # local dev server
npm run build    # production build into dist/
```

Every push to `main` builds and deploys to GitHub Pages via `.github/workflows/deploy.yml`.
For a custom domain (e.g. carcat.app), build with `BASE_PATH=/` and add a `public/CNAME` file.

## Test site (staging)

Push to the `staging` branch to see changes on the test site before they go live
(`.github/workflows/deploy-staging.yml`). It is published to the separate repo
`Lamiya2706/carcat-landing-staging`, shows the live published content (read-only),
has no admin panel, is hidden from search engines (`noindex`, `robots.txt: Disallow: /`)
and carries a red **TEST** badge.

```bash
git checkout -b staging        # or: git checkout staging && git merge main
git push origin staging        # → https://staging.carcat.app/
# happy with it? merge staging into main → carcat.app
```

Local check of the staging build: `STAGING=1 npm run build:fast && npm run preview`.

One-time setup:
1. Create an empty public repo `Lamiya2706/carcat-landing-staging`.
2. Make a deploy key: `ssh-keygen -t ed25519 -C staging-deploy -f staging_key -N ""`.
3. In **carcat-landing-staging** → Settings → Deploy keys → add `staging_key.pub`, tick *Allow write access*.
4. In **carcat-landing** → Settings → Secrets and variables → Actions → new secret `STAGING_DEPLOY_KEY` = contents of `staging_key`. Then delete both key files.
5. Push to `staging` once; then in **carcat-landing-staging** → Settings → Pages → Source: *Deploy from a branch*, `gh-pages` / root.
6. Domain: DNS `CNAME staging → lamiya2706.github.io` (Namecheap). The workflow publishes a `CNAME` file for `staging.carcat.app`; tick *Enforce HTTPS* in **carcat-landing-staging** → Settings → Pages. A repository variable `STAGING_DOMAIN` overrides the domain.

- Copy: English strings live inline in `src/App.tsx`; Azerbaijani translations are in `src/i18n.ts`.
- Behaviour (hero steps, scroll reveal, partner map rotation, menu, theme, language): `src/useLanding.ts`.
- Styles: `src/landing.css`.

## CarCat Business panel

The business panel has its own repo: [Lamiya2706/carcat-business](https://github.com/Lamiya2706/carcat-business)
(served at `business.carcat.app`). This site only links to it: the **CarCat Business** button in the header uses
`VITE_BUSINESS_URL` (`src/business.ts`), default `https://business.carcat.app/login/`.

Old `/business/...` links forward to the same page on the panel's site (a 301 in the generated `_redirects` on
Cloudflare Pages, plus small forwarding pages from `scripts/prerender.mjs` for other hosts), keeping `?id=...`.

- `main` / carcat.app: repository variable `BUSINESS_URL` overrides the address.
- `staging` / the test site: shows the test panel at `https://staging.carcat.app/business/`. The Pages Function
  `functions/business/` fetches it from `https://staging.carcat-business.pages.dev` (built with base `/business/`);
  on carcat.app the same function sends `/business/...` to `https://business.carcat.app/`.
  Repository variable `STAGING_BUSINESS_URL` overrides the button's address.

## Cloudflare Pages (carcat.app host, for app links)

carcat.app moves from GitHub Pages to Cloudflare Pages so the mobile app links work (`carcat.app/app/...`):
GitHub Pages can't serve `/.well-known/apple-app-site-association` as JSON or answer deep `/app/...` paths with 200.

- `public/.well-known/apple-app-site-association`, `public/.well-known/assetlinks.json`: the app link files (from the mobile team).
- `public/app/index.html`: shown when the app isn't installed (store buttons, no redirect).
- `public/_headers`: JSON content type for the two files. `public/_redirects`: every `/app/...` path serves the store page with 200.
  GitHub Pages ignores both files.
- Both workflows still build in GitHub Actions (tests, Supabase content) and then upload `dist` with `wrangler pages deploy`
  once the repository secrets `CLOUDFLARE_API_TOKEN` (permission: Account › Cloudflare Pages › Edit) and
  `CLOUDFLARE_ACCOUNT_ID` exist. Project name: variable `CF_PAGES_PROJECT`, default `carcat`; it is created on the first run.
  `main` → production (`carcat.pages.dev`), `staging` → preview (`staging.carcat.pages.dev`).
- carcat.app switches over only when its custom domain is added to the Pages project (the zone has to be on Cloudflare).
  Until then GitHub Pages keeps serving it.

Check after the switch (the mobile team's list): the two `.well-known` URLs answer 200, `application/json`, no `Location`,
body starting with `{` / `[`; `https://carcat.app/app/home` answers 200 `text/html` with no `Location`.
