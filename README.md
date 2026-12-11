# OneTeam360 Onboarder (prototype)

SPA that onboards a new OneTeam360 tenant. The admin picks the features the company will use. The app works out which setup steps those features need. The admin assigns those steps to collaborators, and everyone fills in the setup data in-app.

**Prototype:** there are no API calls. All state lives in one Zustand store, persisted to `localStorage` under the key `ot360-onboarder`. When a step is completed, the requests the real backend would receive are printed to the console:

```
[onboarding] step completed { stepId, completedBy, at, payload: { requests: [{ method, path, body }] } }
```

## Run

```sh
npm install
npm run dev          # http://localhost:5173
npm test             # vitest (domain logic, locks, schemas, payloads, store)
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
- Rewrite `/* → /index.html`, so deep links like `/team` or `/features` work on reload.
- `Cache-Control`: hashed `/assets/*` cached for a year; `index.html` always revalidated.

No environment variables or backend are needed: all state stays in the browser's `localStorage`.

## How it works

- **Feature picker** (`/features`, admin only). Shows the feature groups from `docs/FEATURE_GROUPS.md`; each group expands into its features. Steps 1–4 are always required. Optional steps come from the mapping in `src/domain/catalog/features.ts`.
  - Removing a feature drops any step that no other selected feature needs, after a confirmation if that step has data.
  - A feature can't be removed if doing so would drop a step that is already completed.
- **Steps** (`src/domain/catalog/steps.ts`). There are 15 steps: 1–12, plus 13a Competitions, 13b Announcements and 13c Automations.
  - Each step lists its hard prerequisites.
  - Automations also depend on Skills, Levels and Note/Task types when those steps are part of the onboarding.
  - A step stays locked until all of its prerequisites are completed.
- **Team & assignments** (`/team`, admin only):
  - Add collaborators with name, email and role.
  - Assign several people to each step.
  - See active edit locks and force-release them.
- **Access.** The admin sees and edits every step. Other users see only the steps assigned to them.
- **Records.** Users can add records and edit the records created during onboarding. Seeded tenant data is read-only. Nothing can be deleted.
- **Locking.** Opening a record to edit it locks it; for Configurations, the single settings record is locked. Typing keeps the lock alive. A lock expires after 30 minutes of inactivity. A step can't be completed while any of its records is locked.
- **Completion** is final. Any assignee or the admin can complete a step, and doing so unlocks the steps that depend on it.
- **Dev user switcher** in the header simulates different people. Each browser tab keeps its own user, and the store syncs between tabs.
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
               logic (derive, locks, permissions), payload builders — pure, unit-tested
  store/       Zustand store (+ persist), toasts, hooks
  components/  ui/ (custom primitives: Button, Input, Select, MultiSelect, Modal, Tabs,
               SortableList, DualListPicker, RichText, …), form/ (react-hook-form wrappers),
               layout/
  pages/       Overview, FeaturePicker, Team, StepPage, DevUi (/dev/ui showcase)
  steps/       EntitySection (list + locked edit modal), one module per step
```

The theme uses the OneTeam360 "Fresh Saffron" palette from `OneTeam360-FE/src/assets/styles/abstract/_variables.scss`, set up as Tailwind v4 `@theme` tokens in `src/index.css`.

In dev builds, `window.__onboarding` exposes the store so you can inspect or drive it from the browser console.
