# OneTeam360 Onboarder (prototype)

SPA that onboards a new OneTeam360 tenant. The admin picks the features the company will use. The app works out which setup steps those features need. The admin then fills in the setup data for each step in-app.

**Prototype:** all state lives in one Zustand store, persisted to `localStorage` under the key `ot360-onboarder`.

**Login and catalogs** use the same endpoints as the OT360 app, on the API set in `VITE_OT360_API_URL` (`src/api/ot360.ts`). It is required: set it in `.env.local` (git-ignored; see `.env.example`), or as a Render environment variable for deploys:

- `POST v1/authentication/login` with `{ email, password }` (`src/api/auth.ts`). The returned token is kept in the store and sent as `Authorization: Bearer`. The signed-in user becomes the onboarding admin (name, email, and `user_id` as the platform id).
- `GET v1/master/country`, `v1/master/state/:countryId`, `v1/master/city/:stateId` (`src/api/geo.ts`) feed the location form's country, state and city selects.
- `GET v1/payment/time-zone` (`src/api/timezones.ts`) feeds the Configurations step's time zone select. The saved value is the time zone's `name`, as in OT360.
- Master catalogs (`src/api/catalogs.ts`), same endpoints as the OT360 app; each needs a login but no specific permission:
  - `GET v1/master/weighted-tier`, `v1/master/impact-multiplier`: importance and impact selects (note types, skill categories, interaction factors).
  - `GET v1/payment/pending-interaction-periods`: Configurations step.
  - `GET v1/master/dynamic-question-option-min-max`, `v1/training/skillquiz-question-option-min-max`: option count limits for profile and skill quiz questions. Multiple-choice questions can't be saved until they load.
  - `GET v1/master/findQuestionType`: daily report answer formats.
  - `GET v1/master/module-permission`: the Roles step's permission tree.
- Catalogs are loaded with React Query (`src/store/catalogs.ts`) and prefetched right after sign-in. They stay fresh for 24 hours and are kept in localStorage (`ot360-onboarder-catalogs`) for 7 days, so reloads don't refetch them (`src/lib/queryClient.ts`). Question types and permissions come from the account's own database, so their cache is keyed by the token's `tenantId`. Changing `VITE_OT360_API_URL` discards the cache.
- A 401 from a catalog signs the admin out.
- CORS: the platform API only allows its own origins. The dev server runs on `localhost:8081` (an allowed origin, the OT360 app's dev port), so stop the OT360 app's dev server first. A deployed onboarder's origin has to be added to the API's CORS allowlist.

There is no offline/demo login: signing in needs a real OneTeam360 account on that API. All other lookups (time zones, weighted tiers, question types, permissions…) are still local.

Every time a step is completed, **all** stored onboarding data (every step of this onboarding, not just the completed one) is sent to a single upsert endpoint (`src/api/upsert.ts`, payload built by `buildUpsertPayload` in `src/domain/payloads.ts`). The endpoint upserts, so the payload can carry every step or just a fragment; records are keyed by `temp_id`.

```
POST <VITE_ONBOARDING_UPSERT_URL>
{ trigger: { type: 'step_completed', stepId, completedById, at },
  selectedFeatureIds,
  steps: [{ stepId, number, title, status, completedAt, completedById, items: [{ resource, body }] }] }
```

The endpoint doesn't exist yet: `/api/v1/onboarding/upsert` is a placeholder. Until `VITE_ONBOARDING_UPSERT_URL` is set, nothing is sent and the payload is only logged as `[onboarding] upsert`.

Once **every** step is completed, the overview shows a **Configure Platform** button (`src/api/configurePlatform.ts`). It calls a second endpoint with no body:

```
POST <VITE_ONBOARDING_CONFIGURE_URL>
→ 2xx { received: true, sessionToken: "<opaque token>" }
```

The onboarder then redirects the admin to `<VITE_OT360_URL>?sessionToken=<token>` for session transfer. This endpoint doesn't exist yet either (`/api/v1/onboarding/configure` is a placeholder). Until `VITE_ONBOARDING_CONFIGURE_URL` is set, the click is only logged as `[onboarding] configure platform` and no redirect happens.

See `.env.example` for all variables. They are read at build time (Vite `VITE_*`), so on Render set them as service environment variables before the build.

## Run

```sh
npm install
npm run dev          # http://localhost:8081
npm test             # vitest (domain logic, schemas, payloads, store)
npm run typecheck
npm run lint
npm run build
npm run i18n:extract # regenerate src/i18n/en.json
```

## Deploy (Render)

The app is a static SPA, deployed as a Render **Static Site** from `render.yaml` (a Blueprint).

1. Push this folder to a GitHub/GitLab/Bitbucket repo.
2. In Render: **New → Blueprint**, pick the repo. Render reads `render.yaml` and creates the `ot360-onboarder` service.
3. Each push to the default branch redeploys.

What `render.yaml` sets up:

- Build: `npm ci && npm run build`, publish `dist/`, Node 24 (also pinned in `.node-version` and `package.json` `engines`).
- Rewrite `/* → /index.html`, so deep links like `/steps/locations` or `/features` work on reload.
- `Cache-Control`: hashed `/assets/*` cached for a year; `index.html` always revalidated.

Signing in needs the OneTeam360 API (`VITE_OT360_API_URL`, required); onboarding state itself stays in the browser's `localStorage`. The other `VITE_*` variables in `.env.example` are optional; set them only to send data to real endpoints.

## How it works

- **Feature picker** (`/features`, admin only). Shows the feature groups from `docs/FEATURE_GROUPS.md`; each group expands into its features. Steps 1–4 are always required. Optional steps come from the mapping in `src/domain/catalog/features.ts`.
  - Removing a feature drops any step that no other selected feature needs, after a confirmation if that step has data.
  - A feature can't be removed if doing so would drop a step that is already completed.
- **Steps** (`src/domain/catalog/steps.ts`). There are 12 steps: 1–11, plus 12 Announcements.
  - Each step lists its hard prerequisites.
  - A step stays locked until all of its prerequisites are completed.
- **Access.** The admin sees and edits every step.
- **Records.** Users can add records and edit the records created during onboarding. Seeded tenant data is read-only. Nothing can be deleted.
- **Completion** is final. Completing a step unlocks the steps that depend on it.
- **Tab sync.** The persisted store syncs between browser tabs.
- **Reset demo** restores the seed. The signed-in user and session are kept.
- **Seed** (`src/domain/seed/generated.ts`) is generated from `Microservices/OneTeam360.Payment/tenant-schema/seed/*.sql`. It contains:
  - roles and their permission grants
  - the 107 permissions
  - levels
  - interaction factors
  - note, task and question types

  Account configuration defaults are copied from the Payment service's `CustomerController.add`.

- **Validation** (`src/domain/schemas.ts`) uses the stricter of the platform's frontend (Vuelidate) and backend (Joi) rules.
- **Files.** None are handled. Skill explanation PDFs, photo references and uploaded videos are added later on the platform; the onboarder only takes video links.

## Structure

```
src/
  domain/      types, catalogs (features, steps), seed, zod schemas,
               logic (derive, permissions), payload builders — pure, unit-tested
  store/       Zustand store (+ persist), toasts, hooks
  components/  ui/ (custom primitives: Button, Input, Select, MultiSelect, Modal, Tabs,
               SortableList, DualListPicker, RichText, …), form/ (react-hook-form wrappers),
               layout/
  pages/       Overview, FeaturePicker, StepPage, DevUi (/dev/ui showcase)
  steps/       EntitySection (list + edit modal), one module per step
```

The theme uses the OneTeam360 "Fresh Saffron" palette from `OneTeam360-FE/src/assets/styles/abstract/_variables.scss`, set up as Tailwind v4 `@theme` tokens in `src/index.css`.

In dev builds, `window.__onboarding` exposes the store so you can inspect or drive it from the browser console.
