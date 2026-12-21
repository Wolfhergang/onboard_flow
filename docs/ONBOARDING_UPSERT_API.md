# Onboarding upsert endpoint: payload reference

As of 2026-12-21.

Each time an admin completes a step, the onboarder sends a JSON `POST` with **all** the onboarding data it holds to one endpoint. The endpoint upserts that data into the **Redis temporary database**, per account, and creates **no records** in the platform databases. The data stays in Redis until everything needed to configure the tenant has arrived. A separate endpoint, out of scope here, then configures the tenant from it.

The same data arrives again with every later completion, so the endpoint must be idempotent. It must accept either the full set of steps or a fragment (one or a few steps).

## Endpoint

| | |
|---|---|
| Method | `POST` |
| URL | Chosen by the backend engineer; `/api/v1/onboarding/upsert` is only a placeholder. Send the final URL to the frontend engineer, who sets it in the onboarder's `VITE_ONBOARDING_UPSERT_URL` build variable. While that is unset, the onboarder sends nothing. |
| Headers | `Content-Type: application/json` and an authentication header. The payload has no account id, so take the account from the authentication header. |
| Success | Any `2xx`. The response body is ignored. |
| Failure | Any non-`2xx` or network error is shown to the admin as a toast. The step **stays completed**, and nothing retries automatically. The next step completion resends everything. |

### When it is called

- Once per step completion, right after the step is marked complete.
- Completion is final in the onboarder. A completed step's records can no longer be edited.
- Steps that are not completed are editable drafts. Their records are sent too, and they can change or disappear between calls (see Storage in Redis).

## Payload shape

```ts
interface UpsertPayload {
  trigger: {
    type: 'step_completed';
    stepId: StepId;              // the step just completed
    completedById: number | null; // platform user id of the admin
    at: string;                  // ISO 8601 UTC, e.g. "2026-12-21T15:06:15.000Z"
  };
  selectedFeatureIds: number[];  // features the admin picked (ascending); see Features
  steps: UpsertStep[];           // every step of this onboarding, or a subset
}

interface UpsertStep {
  stepId: StepId;
  number: string;                // display number: "1", "7", "12a"
  title: string;
  status: 'available' | 'in_progress' | 'completed' | 'blocked';
  completedAt: string | null;    // ISO 8601 UTC
  completedById: number | null;
  items: { resource: string; body: object }[];
}
```

- **`steps`:** the onboarder currently sends every step of this onboarding, meaning the 4 core steps plus the steps the selected features need, in catalog order. A step with nothing to send has `items: []`.
- **`resource`:** the existing platform route the record maps to, for example `/api/v1/master/locations`. When the tenant is configured, it says which table and service the record goes to. `body` uses the same field names that route already accepts (snake_case, except automations).
- **`status`:**
  - `blocked`: the step's prerequisites are not completed.
  - `available`: the step is not blocked and has no data yet.
  - `in_progress`: the step has data but is not completed.
  - `completed`: the admin completed the step.

### Steps

| `stepId` | `number` | Title | Always present | Prerequisites | `resource` values |
|---|---|---|---|---|---|
| `configurations` | 1 | Configurations | yes | none | `/api/v1/payment/update-account/:account_configuration_id` |
| `locations` | 2 | Locations | yes | none | `/api/v1/master/locations` |
| `jobTypes` | 3 | Job types | yes | none | `/api/v1/master/jobtype` |
| `roles` | 4 | Roles | yes | none | `/api/v1/master/role` |
| `profileQuestions` | 5 | Profile questions | feature | none | `/api/v1/master/dynamic-question` |
| `skills` | 6 | Skills | feature | jobTypes | `/api/v1/master/trainingcategory`, `/api/v1/master/training`, `/api/v1/master/photo-reference`, `/api/v1/master/video-reference`, `/api/v1/training/skillquiz/add-question` |
| `levelsFactors` | 7 | Levels & interaction factors | feature | none | `/api/v1/master/level`, `/api/v1/master/interaction-factor` |
| `certificateTypes` | 8 | Certificate types | feature | jobTypes | `/api/v1/master/certificatetype` |
| `noteTaskTypes` | 9 | Note & task types | feature | none | `/api/v1/master/notetype`, `/api/v1/master/tasktype` |
| `dailyReports` | 10 | Daily report templates | feature | locations, jobTypes | `/api/v1/dailyreport/report` |
| `feedback` | 11 | 360 feedback questions | feature | locations | `/api/v1/master/feedback-question` |
| `competitions` | 12a | Competitions | feature | locations, jobTypes | `/api/v1/competition/` |
| `announcements` | 12b | Announcements | feature | locations, jobTypes | `/api/v1/notification/announcement` |
| `automations` | 12c | Automations | feature | none | `/api/v1/notification/automate/add` |

### Features

`selectedFeatureIds` holds ids from this list. The 4 core steps are always part of the onboarding. A feature adds the steps in its row; features with no steps add nothing.

| Id | Feature | Steps it adds |
|---|---|---|
| 2 | Team directory | none |
| 3 | Employee profile | none |
| 4 | Profile details | `profileQuestions` |
| 5 | Skill assessments | `skills` |
| 6 | Multi-skill assessments | `skills` |
| 7 | Skill quizzes | `skills` |
| 8 | Skill reviews | `skills` |
| 10 | Certificates | `certificateTypes` |
| 11 | Certificate report | `certificateTypes` |
| 12 | Tasks | `noteTaskTypes` |
| 13 | Notes | `noteTaskTypes` |
| 14 | Interactions & points | `levelsFactors` |
| 15 | Levels | `levelsFactors` |
| 16 | Competitions | `levelsFactors`, `competitions` |
| 17 | Dashboards | `levelsFactors` |
| 18 | Daily reports | `dailyReports` |
| 19 | Skill assessment report | `skills` |
| 20 | 360 feedback | `feedback` |
| 22 | Check-in / check-out | none |
| 24 | Announcements | `announcements` |
| 25 | Notifications | none |
| 26 | Automations | `automations` |
| 28 | Roles & permissions | none |
| 29 | System management | none |
| 31 | Company account & configuration | none |

## Storage in Redis

- **One key per tenant.** All of a tenant's onboarding data lives under a single Redis key, for example `onboarding:{accountId}`, with the account taken from the authentication header. That key holds every step received (by `stepId`) plus `selectedFeatureIds` and the last `trigger`.
- **Merge by step.** A step in the payload replaces the stored copy of that step. Steps not in the payload stay as they are.
- **Store each step as received:** `status`, `completedAt`, `completedById` and `items`, without changes. Records are not created, validated as a set, or resolved here; that is the configuration endpoint's job.
- **Idempotent:** sending the same payload twice leaves Redis in the same state.
- **Expiry:** set a TTL so abandoned onboardings expire (see Open questions).
- **Drafts change between calls.** A step that is not completed can be edited, so the next call carries new values for it. Completed steps no longer change.
- **Steps missing from a payload stay stored.** While a step is not completed, the admin can deselect the feature that needs it. The onboarder then deletes that step's data locally, so later payloads no longer include it. The endpoint never removes a step from Redis: steps that are not completed are validated by the backend when the tenant is configured. Completed steps never disappear from payloads.

## Identifiers and references

These matter when the tenant is configured from the stored data. The upsert endpoint stores them as received.

- **`temp_id` identifies a record.** The onboarder generates it client-side when a record is created, in the form `<entity>-<8 base-36 chars>`, for example `locations-k3j9x2ab`. It never changes for that record. When the tenant is configured, keep a `temp_id → platform id` mapping to resolve references.
- **Only records created during onboarding are sent.** Records the new account already comes with (3 roles, 10 levels, the interaction factors, 5 note types, 3 task types) are read-only in the onboarder and never appear in `items`.
- **A reference field holds either a `number` or a `string`:**
  - `number`: the platform id of a record the account already comes with (for example role `2`), or a global lookup id (country, weighted tier, question type).
  - `string`: the `temp_id` of a record created during onboarding. The record it points to may sit in another step. Resolve these after creating the records they point to; see the order below.
- **Creation order that satisfies every reference:** locations → jobTypes → roles → skill categories → skills → skill photos, videos and quiz → levels → interaction factors → certificate types → note types → task types → reports → feedback questions → competitions → announcements → automations. Locations can reference another location through `parent_location_id`.
- **Files are metadata only.** File fields (`explanation`, `images`, `video`, `banner_image`) carry only the original file name; the files themselves are not uploaded yet. The backend engineer chooses how files are stored and tells the frontend engineer, who then changes the onboarder to match.
- **Records without a `temp_id`:** skill photos, videos and quiz questions point to their skill; daily report groups and questions are nested in their report; automations have no id at all.
- **No deletes:** the onboarder has no delete action. A record only disappears when its whole step is dropped.

## Bodies per resource

All dates are `YYYY-MM-DD`. Every id field below is the number-or-`temp_id` reference described in Identifiers and references.

### Configurations: `/api/v1/payment/update-account/:account_configuration_id`

Exactly one item: a flat code → value map of the account configuration, all values strings. The path keeps the platform route's `:account_configuration_id` placeholder; the backend resolves it from the account. The admin's `date_time_format` is not sent as is: it becomes `time_format`, `"HH:mm A"` or `"HH:mm"`.

Keys: `time_zone`, `date_format`, `time_format`, `training_master_photos_count`, `training_master_video_count`, `points_for_positive_performance`, `cron_points_calculation`, `cron_announcement_on`, `deduct_points_for_negative_performance`, `deduct_points`, `threshold_score_for_points_calculation`, `additional_points_for_points_calculation`, `cron_task_overDue`, `cron_certificate_expire`, `cron_competiton_completion`, `cron_points_notification`, `cron_report_submission`, `cron_certificate_report_submission`, `cron_announcement`, `automated_task_due_date_days`, `notification_mail_all_users`, `cron_checkin`, `checkin_points_calculation`, `expire_certificate_days_limit`, `allow_multiple_checkin`, `note_notification_roles`, `cron_360feedback_report_submission`, `receive_360feedback_report_on`, `pending_interaction_period_days`.

This item is sent even when the admin never changed the defaults.

### Locations: `/api/v1/master/locations`

| Field | Type | Notes |
|---|---|---|
| `temp_id` | string | record id |
| `name` | string | |
| `parent_location_id` | id \| null | another location |
| `description` | string | |
| `address_1`, `address_2` | string | |
| `country_id`, `state_id`, `city_id` | number | global lookup ids |
| `zip` | string | |

### Job types: `/api/v1/master/jobtype`

`temp_id`, `name`, `description` (all strings), `color` (hex string, for example `"#2f80ed"`).

### Roles: `/api/v1/master/role`

| Field | Type | Notes |
|---|---|---|
| `temp_id` | string | |
| `name`, `description` | string | |
| `dashboard` | `"Manager"` \| `"Employee"` | |
| `track_pending_interactions` | boolean | |
| `permissions_ids` | number[] | platform permission ids |
| `page` | `"add"` | constant, kept from the platform route |

### Profile questions: `/api/v1/master/dynamic-question`

| Field | Type | Notes |
|---|---|---|
| `temp_id` | string | |
| `question` | string | |
| `required` | boolean | |
| `answer_format` | `"text"` \| `"multiple_choice"` | |
| `sequence` | number | 1-based, in the order the questions were created |
| `questionOptions` | `{ option_value: string, sequence: number }[]` | empty unless `multiple_choice` (2–6 options) |

### Skills

**Skill category** `/api/v1/master/trainingcategory`: `temp_id`, `name`, `weighted_tier_id`, `description`.

`weighted_tier_id`, here and in interaction factors and note types: 1 Extremely Important (score 50), 2 Very Important (40), 3 Important (20), 4 Slightly Important (10), 5 Not Important (0).

**Skill** `/api/v1/master/training`:

| Field | Type | Notes |
|---|---|---|
| `temp_id` | string | |
| `name`, `description` | string | |
| `training_category_id` | id | skill category |
| `job_type_id` | id[] | job types |
| `explanation` | string \| null | file name |

Each skill is followed in `items` by its children, which carry `training_id` / `skill_id` = the skill's `temp_id` and no `temp_id` of their own:

- **Photo** `/api/v1/master/photo-reference`: `training_id`, `title`, `description`, `images` (file name or null), `sequence`.
- **Video** `/api/v1/master/video-reference`: `training_id`, `type` (`"Add Link"` \| `"Upload Video"`), `title`, `description`, `sequence`. With `"Add Link"` the item adds `source` (`"YouTube"` \| `"Vimeo"` \| `"Other"`) and `link`. With `"Upload Video"` it adds `video` (file name).
- **Quiz question** `/api/v1/training/skillquiz/add-question`: `skill_id`, `question`, `is_required`, `correct_answer` (the option text), `description`, `question_options: { option, sequence, isCorrectAnswer }[]` (2–4 options). It has no `sequence` field; the order in `items` is the quiz order.

### Levels & interaction factors

**Level** `/api/v1/master/level`: `temp_id`, `level` (number), `name`, `description`, `point_range_from`, `point_range_to`, `range` (numbers).

**Interaction factor** `/api/v1/master/interaction-factor`: `temp_id`, `name`, `description`, `job_type_ids` (id[]), `weighted_tier_id` (number).

### Certificate types: `/api/v1/master/certificatetype`

`temp_id`, `name`, `description`, `job_types` (id[]), `auto_assign` (boolean).

### Note & task types

**Note type** `/api/v1/master/notetype`: `temp_id`, `name`, `description`, `weighted_tier_id` (number), `impact_multiplier_id` (1 Positive, 2 Neutral, 3 Negative), `is_default` (always `false`), `send_notification`, `notify_management_user`, `read_acknowledgement` (booleans).

**Task type** `/api/v1/master/tasktype`: `temp_id`, `name`, `description`.

### Daily report templates: `/api/v1/dailyreport/report`

| Field | Type | Notes |
|---|---|---|
| `temp_id` | string | |
| `name` | string | |
| `location_ids`, `job_type_ids` | id[] | |
| `groups` | `{ name, description, sequence, questions: Question[] }[]` | nested; no group id |
| `questions` | `Question[]` | questions not in a group |

`Question` fields:

- `title`, `is_required`, `is_predefined` (always `false`).
- `question_type_id`: 1 Multiple choice, 2 Checkboxes, 3 Number, 4 Dynamic entities, 5 Short answer, 6 Attachment.
- `options`: `{ option_key, option_value, sequence }[]`.
- `is_for_dynamic_entity`: `true` when the type is 4.
- `entity`: `"employee"` \| `"task"` \| `"note"`, or `null` when the type is not 4.
- `dynamic_remark`, `dynamic_allow_multiple`.

Groups and questions have no id of their own; they belong to their report.

### 360 feedback questions: `/api/v1/master/feedback-question`

`temp_id`, `feedback_category` (`"Manager"` \| `"Location"`), `question`, `is_required`, `location_ids` (id[]; empty unless the category is `"Location"`), `sequence`.

### Competitions: `/api/v1/competition/`

`temp_id`, `name`, `start_date`, `end_date`, `description`, `banner_image` (file name or null), `location_id` (id[]), `job_type_id` (id[]), `assignees` (id[]: employees; always empty during onboarding, because no team members exist yet).

### Announcements: `/api/v1/notification/announcement`

| Field | Type | Notes |
|---|---|---|
| `temp_id` | string | |
| `name` | string | |
| `description` | string | **HTML** from a rich-text editor |
| `short_description` | string | plain text, first 160 chars of `description` |
| `email_notification`, `push_notification`, `sms_notification` | boolean | |
| `start_date`, `end_date` | string | |
| `locations`, `job_types`, `employees` | id[] | `employees` is empty during onboarding |

### Automations: `/api/v1/notification/automate/add`

camelCase body, as the platform route takes it. **No `temp_id`.**

Always present: `name`, `eventCode`, `actionCode`, `recipientCode`, `status` (`"Active"`).

- **`eventCode`:** 1 Birthday, 2 User levels up, 3 Competition ends, 4 Work anniversary, 5 New user activated, 6 Task changes, 7 New note created.
- **`actionCode`:** 1 Create task, 2 Email, 3 SMS, 4 Push, 5 Announcement, 6 Assign points.
- **`recipientCode`:** 1 Contextual user, 2 All active users, 3 Custom phone, 4 Users matching location/job type, 5 Specific users, 6 Custom email.

Fields that depend on the event:

- `refiner1` (string), when the event has one. For a competition end it is the winner (1 All, 2 1st, 3 2nd, 4 3rd). For a work anniversary it is the year (1–4, or 5 = custom). For a task change it is the status (1 Completed, 2 Edited, 3 Created).
- `refiner2` (id), the level, task type or note type, depending on the event.
- `workAnniversaryYear` (number), when the custom year is chosen.

Fields that depend on the action:

| `actionCode` | Fields |
|---|---|
| 1, task | `taskTitle`, `taskDescription`, `taskTypeId` (id), `taskIsGroup`, `taskIsPrivate`, `taskDueDateNumberOfDays`, `taskDueDateTypeOfDate` |
| 1, skill review | `skillReviewTrainingId` (id, skill), `skillReviewDescription`, `skillReviewDueDateNumberOfDays`, `skillReviewDueDateTypeOfDate` |
| 2 | `emailSubject`, `emailBody` |
| 3 | `smsText` |
| 4 | `pushTitle`, `pushText` |
| 5 | `announcementTitle`, `announcementText`, `announcementEmail`, `announcementPush`, `announcementSms`, `announcementEndDateNumberOfDays`, `announcementEndDateTypeOfDate` |
| 6 | `assignPointsQuantity`, `assignPointsReason` |

`*TypeOfDate` fields: 1 day(s), 2 week(s), 3 month(s).

Fields that depend on the recipient:

| `recipientCode` | Extra field |
|---|---|
| 3 | `recipientPhoneNumber` |
| 4 | `recipientLocationsJobTypes: { location_id, job_type_id }[]` |
| 5 | `recipientSelectedUsers` (id[]) |
| 6 | `recipientEmail` |

## Example

Feature 16 (Competitions) is selected. Steps 1–3 are completed, and this call was triggered by completing Job types. Roles and Levels have no onboarding records yet. A competition draft already references the new location and job type by `temp_id`.

```json
{
  "trigger": { "type": "step_completed", "stepId": "jobTypes", "completedById": 48213, "at": "2026-12-21T15:06:15.000Z" },
  "selectedFeatureIds": [16],
  "steps": [
    {
      "stepId": "configurations", "number": "1", "title": "Configurations",
      "status": "completed", "completedAt": "2026-12-21T15:00:30.000Z", "completedById": 48213,
      "items": [
        {
          "resource": "/api/v1/payment/update-account/:account_configuration_id",
          "body": { "time_zone": "UTC", "date_format": "MM/DD/YYYY", "time_format": "HH:mm A", "cron_points_calculation": "20:00", "…": "…all 29 keys" }
        }
      ]
    },
    {
      "stepId": "locations", "number": "2", "title": "Locations",
      "status": "completed", "completedAt": "2026-12-21T15:03:02.000Z", "completedById": 48213,
      "items": [
        {
          "resource": "/api/v1/master/locations",
          "body": {
            "temp_id": "locations-k3j9x2ab", "name": "Downtown", "parent_location_id": null, "description": "Main store",
            "address_1": "100 Main St", "address_2": "", "country_id": 1, "state_id": 11, "city_id": 111, "zip": "90001"
          }
        }
      ]
    },
    {
      "stepId": "jobTypes", "number": "3", "title": "Job types",
      "status": "completed", "completedAt": "2026-12-21T15:06:15.000Z", "completedById": 48213,
      "items": [
        { "resource": "/api/v1/master/jobtype", "body": { "temp_id": "jobTypes-p8q2m1zz", "name": "Cashier", "description": "", "color": "#2f80ed" } }
      ]
    },
    { "stepId": "roles", "number": "4", "title": "Roles", "status": "available", "completedAt": null, "completedById": null, "items": [] },
    { "stepId": "levelsFactors", "number": "7", "title": "Levels & interaction factors", "status": "available", "completedAt": null, "completedById": null, "items": [] },
    {
      "stepId": "competitions", "number": "12a", "title": "Competitions",
      "status": "in_progress", "completedAt": null, "completedById": null,
      "items": [
        {
          "resource": "/api/v1/competition/",
          "body": {
            "temp_id": "competitions-a1b2c3d4", "name": "January sales push",
            "start_date": "2027-01-04", "end_date": "2027-01-31", "description": "Most positive notes wins.",
            "banner_image": "banner.png", "location_id": ["locations-k3j9x2ab"], "job_type_id": ["jobTypes-p8q2m1zz"], "assignees": []
          }
        }
      ]
    }
  ]
}
```

## Open questions

- [ ] **TTL:** how long should an onboarding entry live in Redis?
