# OneTeam360 Onboarder (prototype)

SPA that onboards a new OneTeam360 tenant. The admin picks the features the company will use. The app works out which setup steps those features need. The admin then fills in the setup data for each step in-app.

**Prototype:** all state lives in one Zustand store, persisted to `localStorage` under the key `ot360-onboarder`.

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
npm run dev          # http://localhost:5173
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

No backend is needed to run the prototype: all state stays in the browser's `localStorage`. The `VITE_*` variables in `.env.example` are optional; set them only to send data to real endpoints.

## How it works

- **Feature picker** (`/features`, admin only). Shows the feature groups from `docs/FEATURE_GROUPS.md`; each group expands into its features. Steps 1–4 are always required. Optional steps come from the mapping in `src/domain/catalog/features.ts`.
  - Removing a feature drops any step that no other selected feature needs, after a confirmation if that step has data.
  - A feature can't be removed if doing so would drop a step that is already completed.
- **Steps** (`src/domain/catalog/steps.ts`). There are 15 steps: 1–12, plus 13a Competitions, 13b Announcements and 13c Automations.
  - Each step lists its hard prerequisites.
  - Automations also depend on Skills, Levels and Note/Task types when those steps are part of the onboarding.
  - A step stays locked until all of its prerequisites are completed.
- **Access.** The admin sees and edits every step.
- **Records.** Users can add records and edit the records created during onboarding. Seeded tenant data is read-only. Nothing can be deleted.
- **Completion** is final. Completing a step unlocks the steps that depend on it.
- **Tab sync.** The persisted store syncs between browser tabs.
- **Reset demo** restores the seed.
- **Seed** (`src/domain/seed/generated.ts`) is generated from `Microservices/OneTeam360.Payment/tenant-schema/seed/*.sql`. It contains:
  - roles and their permission grants
  - the 107 permissions
  - levels
  - interaction factors
  - note, task and question types
  - relations
  - grades

  Account configuration defaults are copied from the Payment service's `CustomerController.add`.
- **Validation** (`src/domain/schemas.ts`) uses the stricter of the platform's frontend (Vuelidate) and backend (Joi) rules.
- **Files.** Only metadata (name, type, size) is kept.

## Structure

```
src/
  domain/      types, catalogs (features, steps, automations), seed, zod schemas,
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
