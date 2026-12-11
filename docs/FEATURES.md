# OneTeam360 Features

A feature inventory built from the code on `staging` (`d4fe0087`, 2026-12-07). It draws on three sources:

- **Routes** in each service's `config/routes.js` (525 route entries across the 7 services).
- **Controllers** in `api/controllers/`.
- **Tenant permission seed**: `OneTeam360.Payment/tenant-schema/seed/permission_module.sql` and `permission.sql` (18 modules, 107 permissions). These are the permission groups that tenant admins see when they set up roles.

Route prefixes below are the paths as each service sees them. Nginx adds `/api/v1/<service>/` in front, or `/api/v1/` for Training. **Permission module** is the tenant permission group that controls the feature. A dash (—) means no tenant permission module controls it.

## Tenant-facing features

| # | Feature | What it does | Service | Main route prefixes | Permission module |
|---|---|---|---|---|---|
| 1 | **Authentication & account access** | Login, token refresh/verify, forgot/reset/create/change password, profile detail, switching between admin, employee and primary-user sign-in | Authentication | `/login`, `/refreshToken`, `/verifyToken`, `/forgot-password`, `/reset-password`, `/sign-in-to-*` | — |
| 2 | **Team directory (employees)** | List, add and edit team members. Covers bulk import, activate/inactivate, reinvite, saved filters, editing hire date, email and team member ID, and profile-detail answers | Training, Master | `/employee/`, `/employee/add`, `/employee/import`, `/employee/activate`, `/employee/deactivate`, `/employee/filter`; Master `/bulk-import`, `/employeelist` | Directory, Profile |
| 3 | **Employee profile** | Per-employee view of tasks, notes, certificates, assessments, points and interactions | Training | `/employee/note`, `/employee/points`, `/employee/employee-interaction` | Profile |
| 4 | **Profile details (dynamic questions)** | Custom profile fields the tenant defines, with options and answers | Master, Training | `/dynamicquestion`, `/dynamic-question` | Master Management (`Dynamic_Questions_Management`) |
| 5 | **Skill assessments (training)** | Skills and skill categories. Assessing a team member, retests, sequencing, video and photo references | Master, Training | Master `/training`, `/trainingcategory`, `/master-training`, `/video-reference`, `/photo-reference`; Training `/training/training-employee`, `/training/sequence` | Skill Assessment, Profile |
| 6 | **Multi-skill assessments (group activities & scenarios)** | Assess several people on several skills at once, with reusable saved scenarios | Training | `/training/group-activity`, `/training/addgroupactivity`, `/training/addscenario`, `/training/get-scenarios` | Skill Assessment |
| 7 | **Skill quizzes** | Quiz questions, options and submissions attached to skills | Training | `/training/skillquiz` | Skill Assessment |
| 8 | **Skill reviews** | Assign a skill review to a team member as a task | Training | `/task/` (assign) | Tasks (`Assign_Skill_Review`) |
| 9 | **Configurable rating scale (grades)** | Per-tenant rating scale with N levels: grade list, resize, weighted tiers, impact multipliers | Master | `/grade`, `/gradelist`, `/weighted-tier`, `/impact-multiplier`, `/feedback-scale` | Master Management (`Rating_Scale_Management`) |
| 10 | **Certificates** | Certificate types, add/assign/review/edit/delete certificates on employees, certificate history, expiry handling | Master, Training | Master `/certificatetype`; Training `/employee/certificate` | Profile, Master Management |
| 11 | **Certificate report** | Certificate report list and export, plus a monthly digest email | Training | `/employee/certificate-report-list` | Certificate Report |
| 12 | **Tasks** | Create, edit, complete and delete tasks. Covers assignees, images, private tasks, scheduled tasks and CSV/Excel export | Training | `/task/` | Tasks, Profile |
| 13 | **Notes** | Note types, plus public and private notes on employees | Master, Training | Master `/notetype`; Training `/employee/note` | Profile, Master Management |
| 14 | **Interactions & points** | Rate interactions using interaction factors and track pending interactions. Points calculation, adjustments, audit and history | Master, Training | Master `/interaction-factor`; Training `/employee/employee-interaction`, `/employee/pending-interactions`, `/employee/points` | Profile, Point History, Master Management |
| 15 | **Levels** | Levels employees progress through, driven by points | Master | `/levels`, `/level` | Master Management |
| 16 | **Competitions** | Create competitions by location and job type. Covers the dashboard and cards, history, and completion through a cron | Training | `/competition/` | Competitions |
| 17 | **Dashboards** | Employee dashboard, manager dashboard, statistics | Training | `/employee/employee-dashboard`, `/employee/manager-dashboard`, `/employee/view-statistics` | Competitions (`View_Competition_Dashboard`) |
| 18 | **Daily reports** | Build report templates with question groups, questions and options, and clone or inactivate them. Covers assigning templates to locations and job types, submitting reports, report history and the digest email | Training | `/dailyreport/report`, `/dailyreport/question` | Daily Report Configuration, Daily Report |
| 19 | **Skill assessment report** | Assessment report list and Excel export | Training | `/training/trainingreport`, `/training/training-report-list` | Skill Assessment Report |
| 20 | **360 feedback** | Feedback questions per location, employee feedback, availability, anonymous and named reports for managers and locations, statistics, weekly digest | Master, Training | Master `/feedback-question`; Training `/employee/feedback*`, `/employee/manager-feedback-report`, `/employee/location-feedback-report` | 360 Feedback Report, Master Management (`360_Feedback_Management`) |
| 21 | **Report cards** | Per-employee report cards with drill-down detail | Training | `/report-cards/` | Report Cards |
| 22 | **Check-in / check-out** | Employee check-in and check-out, check-in requests and review, automatic checkout cron | Training | `/employee/checkin`, `/employee/checkout`, `/employee/employee-checkin` | Directory (`Review_Check_in`) |
| 23 | **Incident reports** | Incidents with areas, locations, attachments, statements, internal notes, a shared view, device state, export, and alerts with alert settings. Includes the draft-reminder and alert crons | Master, Notification, Cronjobs | `/incident/` (46 routes); Notification `/incident-push`; Cronjobs `incidentAlertCron`, `incidentDraftReminderCron` | Incident Reports |
| 24 | **Announcements** | Create and configure announcements targeted by location, job type and employee. Includes scheduled sending | Notification, Cronjobs | `/announcement`, `/announcementList` | Configurations (announcement permissions) |
| 25 | **Notifications** | In-app notification list, read state and count. Push (Firebase), email (SendGrid) and SMS (Twilio) through a notification queue, plus per-employee preferences | Notification, Cronjobs | `/notification`, `/read`, `/get-count`, `/send` (service-to-service) | — |
| 26 | **Automations** | Rule-based notification triggers with a run log | Notification, Cronjobs | `/automate/` | Company Account (`Manage_Automations`) |
| 27 | **Chat** | TalkJS conversations: create, edit and delete them, add users, list tenant users | Training, Authentication | `/chat/` | — |
| 28 | **Roles & permissions** | Role CRUD, role-permission mapping, module-permission tree | Master | `/roles`, `/role`, `/module-permission` | Role Management |
| 29 | **System management (master data)** | Job types, locations, facility areas, task types, relations, departments, plus country, state and city lookups | Master | `/jobtype`, `/locations`, `/facility-area`, `/tasktype`, `/relation`, `/departments`, `/country`, `/state`, `/city` | Master Management |
| 30 | **Scheduling integrations (When I Work)** | Connect a When I Work tenant and test the connection. Map users, locations, job types and roles. Transfer users in and out, sync calendars and shifts, and clock in, clock out or take a break through webhooks | Master | `/tenant/integrations` (22 routes), `/integrations` | Company Account (`Manage_Integrations`) |
| 31 | **Company account & configuration** | Company account settings, tenant configuration flags, view-all-locations and view-all-job-types scopes, impersonating team members, exposing the API key | Master, Payment | Payment `/account-detail`, `/update-account` | Company Account, Configurations |
| 32 | **Resources** | Tenant resource library. **Permission only:** `Manage_Resources` is seeded, but no route or controller references it. Master has a `Resource` model and `PUT /training/update-sequence` orders skill resources | Master | — | Company Account (`Manage_Resources`) |
| 33 | **Subscriptions & billing (Stripe)** | Subscription plans and products, customers, payment methods, quotes, coupons, discounts, payment links, declined-payment handling, Stripe webhooks, the public signup flow, and creating the tenant database on signup | Payment | `/subscription`, `/subscriptionmaster`, `/customer`, `/paymentmethod`, `/quotes`, `/coupon`, `/public` | Company Account |
| 34 | **Public API exposure (Azure APIM)** | Create APIM products, add APIs and policies to them, list and regenerate secret keys | Payment | `/azure-*` | Configurations (`Expose_API`) |
| 35 | **Bug & mobile crash reports** | Bug and crash reports sent by the frontend and mobile apps before login (public routes) | Master | `/bugreport`, `/mobilereport` | — (public) |

## Super-admin (platform operator) features

| # | Feature | What it does | Service | Main route prefixes |
|---|---|---|---|---|
| 36 | **Super-admin auth & users** | Super-admin login, password flows, admin user CRUD, reinvite | SuperAdmin | `/login`, `/user`, `/user-list`, `/reinvite` |
| 37 | **Customer management** | Customer (tenant) list, active employee counts, export | SuperAdmin | `/customer-list`, `/customer-active-employee`, `/export-customer` |
| 38 | **Platform dashboard** | Cross-tenant dashboard | SuperAdmin | `/dashboard` |
| 39 | **Feature flags** | Per-account feature flags | SuperAdmin | `/feature-flag` |
| 40 | **Impersonation** | Log in as a tenant user | SuperAdmin | `/impersonate` |
| 41 | **Platform notifications** | Master notification templates and queue | SuperAdmin | `/notification` |

## Background jobs (crons)

These are registered in each service's `config/cronjobs.js` and support the features above.

| Cron method | Supports feature |
|---|---|
| `cronFunction` | Status updates (Cronjobs) |
| `notificationCron` | Notifications (#25). Registered in 2 services |
| `automationCron` | Automations (#26) |
| `incidentAlertCron`, `incidentDraftReminderCron` | Incident reports (#23) |
| `certificateCronFunction` | Certificates (#10) |
| `competitionCompletionCron` | Competitions (#16) |
| `cronCheckInFunction`, `checkoutCronFunction` | Check-in / check-out (#22) |
| `cronFunctionDailyReport` | Daily reports (#18) |
| `cronFunctionTask`, `cronTaskScheduledFunction` | Tasks (#12) |
| `cronFunctionEmployee` | Team directory (#2) |
| `feedBackCronFunction` | 360 feedback (#20) |
| `bulkImportCron` | Bulk employee import (#2) |
| `paymentFailedCronFunction` | Subscriptions & billing (#33) |

## Infrastructure / internal (not user features)

- **Health checks**: `/health-check` on every service.
- **Cache refill**: Master `/refill-cache`, `/refill-master-cache`, `/refill-tenant-cache` (Redis).
- **Service-to-service endpoints**: Notification `/send` and `/automate/trigger-cron`, plus Training `/employee/checkin|checkout|add-import`, gated by `hasServiceKey`. Also Master internal routes gated by `internalServiceKey`.
- **Payment event publishing**: `paymentevents/publish-event`.

## Tenant permission modules

| Module | Code | Permissions |
|---|---|---|
| Directory | `Employee_List` | 10 |
| Profile | `Employee_Profile` | 23 |
| Skill Assessment | `Training_&_Development` | 4 |
| Tasks | `Tasks` | 10 |
| Competitions | `Competitions` | 5 |
| Role Management | `Role_Management` | 4 |
| Master Management | `Master_Management` | 13 |
| Daily Report Configuration | `Daily_Report_Configuration` | 5 |
| Daily Report | `Daily_Report` | 4 |
| Skill Assessment Report | `Training_Report` | 2 |
| Point History | `Point_History` | 1 |
| Company Account | `Company_Account` | 4 |
| Configurations | `Configurations` | 9 |
| Certificate Report | `Certificate_Report` | 3 |
| 360 Feedback Report | `360_Feedback_Report` | 4 |
| Report Cards | `Report_Cards` | 1 |
| Incident Reports | `Incident_Reports` | 5 |

The seed has no module 16. The numbering skips from 15 to 17.
