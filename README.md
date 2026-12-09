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
git push origin staging        # → https://lamiya2706.github.io/carcat-landing-staging/
# happy with it? merge staging into main → carcat.app
```

Local check of the staging build: `STAGING=1 npm run build:fast && npm run preview`.

One-time setup:
1. Create an empty public repo `Lamiya2706/carcat-landing-staging`.
2. Make a deploy key: `ssh-keygen -t ed25519 -C staging-deploy -f staging_key -N ""`.
3. In **carcat-landing-staging** → Settings → Deploy keys → add `staging_key.pub`, tick *Allow write access*.
4. In **carcat-landing** → Settings → Secrets and variables → Actions → new secret `STAGING_DEPLOY_KEY` = contents of `staging_key`. Then delete both key files.
5. Push to `staging` once; then in **carcat-landing-staging** → Settings → Pages → Source: *Deploy from a branch*, `gh-pages` / root.
6. Optional domain: add a DNS `CNAME staging → lamiya2706.github.io` and set the repository variable `STAGING_DOMAIN=staging.carcat.app` in **carcat-landing**.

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

**Sign up uses the real CarCat Business registration API** (`src/business/auth/registration/`): TIN lookup,
register, SMS code resend/verify and set password. The base URL comes from `VITE_BUSINESS_API_URL`
(default `https://digital-innovation.agency/auth/server`; e.g. `VITE_BUSINESS_API_URL=http://localhost:9090 npm run dev`).
The shared JSON client is `src/business/api/http.ts`; API error codes become screen messages in
`registration/registrationErrors.ts`. The access token from sign-up is stored as the session (it expires after 15 minutes).
The API must allow the site's origin (CORS) for the browser to call it.

Everything else is a **test stand-in** for now. To connect the real CarCat Business API, replace only these:

| Interface | File | Used for |
| --- | --- | --- |
| `AuthService` | `src/business/auth/authService.ts` | log in and password reset (not in the registration API yet) |
| `VehicleService` | `src/business/cars/vehicleService.ts` | My Cars list, search, paging; adding, editing, deleting a car; mileage |
| `ScheduleService` | `src/business/cars/vehicleService.ts` | Car schedule: add / edit / delete / hide a service, drivetrain |
| `HistoryService` | `src/business/history/historyService.ts` | Digital history: completed visits, share link for the QR code |
| `SettingsService` | `src/business/settings/settingsService.ts` | company profile, account deletion, app feedback, support requests and file uploads |
| `CatalogService` | `src/business/cars/vehicleService.ts` | makes and models in Add vehicle |
| `AccountService` | `src/business/session/accountService.ts` | name and photo in the header |

Test mode: any 9-digit number and password log in, the password-reset SMS code is always `123456`, and
`/business/cars/?demo=empty` shows the empty garage. In Digital history every 4th demo car (e.g. `?id=veh-4`) has no
visits, to show the empty state; the share link points to a placeholder address until the public history page exists. Changes to cars and schedules are kept for the browser tab
(sessionStorage); the mock's service intervals in `schedule/mockScheduleService.ts` are placeholders for the API's.
