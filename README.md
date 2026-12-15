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

`/business/login/`, `/business/signup/`, `/business/cars/` (My Cars), `/business/cars/add/` (Add vehicle) and
`/business/cars/details/?id=…` (Vehicle details) live in `src/business/`. They use
[Chakra UI](https://chakra-ui.com) with a theme built from the Figma file "CarCat Business"
(`src/business/theme/system.ts`) and load as their own chunk, so the landing page does not download them.

```
src/business/
  BusinessApp.tsx     entry: theme, language, page for the URL, session guard
  paths.ts            business URLs
  theme/              Chakra theme (Figma colours and text styles)
  i18n/               Azerbaijani copy (az.ts) and the language context
  components/         shared UI: AppShell, Sidebar, WorkspaceHeader, TextField, PrimaryButton, ...
  auth/               log in / sign up / reset flow (useAuthFlow.ts holds the logic, steps/ the screens)
  cars/               My Cars page, table, empty garage
    add/              Add vehicle form
    form/             vehicle fields and the Zod schema shared by Add vehicle and Update details
    queries.ts        React Query hooks over the car services (screens never call services directly)
    details/          Vehicle details page, CarScheduleSection (also used by Maintenance), schedule pop-ups (dialogs/)
    picker/           car carousel + car menu shared by Maintenance and Digital history
    schedule/         service schedule types, progress maths, mock
  maintenance/        Maintenance page (pick a car, its Car schedule)
  settings/           Settings: Profile, Language, App feedback, Support (uploads), Privacy/Terms, Log out; SettingsService + mock
  history/            Digital history: visits, totals, Share QR dialog, HistoryService + mock
  shared/             dates, query client, session storage, small hooks
  test/               test setup and renderBusiness() helper
  session/            signed-in session and account
```

How the code is put together:

- **Data**: [TanStack Query](https://tanstack.com/query) (`cars/queries.ts`) caches lists, cars and schedules and refreshes
  them after a change. The services behind it are the only files to replace for the real API.
- **Forms**: [react-hook-form](https://react-hook-form.com) with [Zod](https://zod.dev) schemas
  (`cars/form/schema.ts`, `cars/details/dialogs/schemas.ts`, `auth/schemas.ts`). Error messages are English source
  strings, translated where they are shown.
- **Tests**: [Vitest](https://vitest.dev) + Testing Library, next to the code as `*.test.ts(x)`. Run `npm test`
  (or `npm run test:watch`). Both deploy workflows run them, and a failing test stops the deploy.

**Log in, password reset and sign up use the real CarCat Business API** (base URL from `VITE_BUSINESS_API_URL`,
default `https://digital-innovation.agency/auth/server`; e.g. `VITE_BUSINESS_API_URL=http://localhost:9090 npm run dev`):

- `src/business/api/` – the shared JSON client (`http.ts`, typed `ApiError` / `NetworkError`) and its config.
- `src/business/auth/login/` – login, forgot password (SMS code → reset token → new password), refresh.
- `src/business/auth/registration/` – TIN lookup, register, SMS code, set password.
- `src/business/auth/authErrors.ts` – API error codes → screen messages, lock and cooldown countdowns.
- `src/business/session/` – the session keeps the access token (15 min) and refresh token (1 year);
  `useSessionKeeper` refreshes the access token a minute before it runs out, and `getAccessToken()` gives a fresh
  token for authenticated calls. A refused refresh token logs the person out. Sign up returns no refresh token,
  so that session ends after 15 minutes.

The API must allow the site's origin (CORS) for the browser to call it.

**Cars** use the real business car API (`src/business/cars/api/`: `carApi.ts` endpoints, `mapping.ts` API ⇄ panel data,
`apiServices.ts` the `VehicleService` and `CatalogService` built on them). Base URL: `VITE_BUSINESS_CAR_API_URL`, default
`https://digital-innovation.agency/carland/server-carland` (the Carland service, not the auth one). Every call sends the access token, `Accept-Language` and `X-Business-User-Id` (from the auth answer or the token claim); car calls also send `phoneNumber`. A 401 signs
the user out. The API has no single-car endpoint, so Vehicle details reads the car from the list; drivers are not in the API yet.

**Maintenance and photos** use the business maintenance and photo API on the same base (`cars/api/maintenanceApi.ts`). These calls
send the token, `phoneNumber` and `Accept-Language`, but not `X-Business-User-Id` (the backend reads it from the token).
- Car schedule (`cars/api/apiScheduleService.ts`): read and Recalculate in English, so the dates ("01 Jun, 2026") can be parsed
  (`maintenanceMapping.ts`); names come in az/en/ru. Edits send the panel's language, so refusals (e.g. a service centre's locked
  last service, 409) read right. Add schedule works the next service out from the line's interval. Hide is kept in this browser
  (localStorage `ccb-hidden-schedule`); the API has no delete or drivetrain, so those actions are gone.
- Car photo (`CarPhoto.tsx`, `photo/`): the AI photo is fetched with the token as a file. There is no button: a photo is asked
  for right after a car is added, and when a car's details open and it has none (at most every 30 min per car). While it is
  being made, every card of that car shows the dot ripple (Figma 7482:35904) and looks for it every 10 s for up to 3 minutes.
- Profile photo (`settings/profilePhotoService.ts`): Settings › Profile uploads it on Save (multipart `file`) and can remove it;
  the header shows it too.

The rest of the panel is a **test stand-in** for now. To connect the real CarCat Business API, replace only these:

| Interface | File | Used for |
| --- | --- | --- |
| `HistoryService` | `src/business/history/historyService.ts` | Digital history: completed visits, share link for the QR code |
| `SettingsService` | `src/business/settings/settingsService.ts` | company profile text, account deletion, app feedback, support requests and file uploads |
| `AccountService` | `src/business/session/accountService.ts` | name in the header |

Tests use the in-memory mocks (`mockVehicleService.ts`, `mockCatalogService.ts`, `schedule/mockScheduleService.ts`, the mock profile photo). In Digital history every 4th demo car (e.g. `?id=veh-4`) has no
visits, to show the empty state; the share link points to a placeholder address until the public history page exists. Changes to cars and schedules are kept for the browser tab
(sessionStorage); the mock's service intervals in `schedule/mockScheduleService.ts` are placeholders for the API's.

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
