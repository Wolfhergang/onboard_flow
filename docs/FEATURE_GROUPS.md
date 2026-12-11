# OneTeam360 Feature Groups

This file groups the 41 features in [`FEATURES.md`](FEATURES.md) into 9 broad areas. The numbers in brackets (#n) point to rows in that file, which has the routes, services and permissions for each feature.

Every feature appears in exactly one group. Background jobs and internal endpoints are not features, so they are left out here.

| # | Group | Features | Main services |
|---|---|---|---|
| 1 | Identity & Access | 3 | Authentication, Master, Payment |
| 2 | Workforce Management | 4 | Training, Master |
| 3 | Skills & Learning | 7 | Master, Training |
| 4 | Performance & Engagement | 5 | Training, Master |
| 5 | Operations & Daily Work | 4 | Training, Master |
| 6 | Reporting & Analytics | 4 | Training |
| 7 | Communication | 4 | Notification, Cronjobs, Training |
| 8 | Account, Billing & Integrations | 4 | Payment, Master |
| 9 | Platform Administration (super-admin) | 6 | SuperAdmin |

---

## 1. Identity & Access

Who can sign in, and what they are allowed to do once signed in.

- Authentication & account access (#1)
- Roles & permissions (#28)
- Public API exposure through Azure APIM (#34)

## 2. Workforce Management

The people records the rest of the product is built on.

- Team directory: add, import, inactivate, reinvite (#2)
- Employee profile (#3)
- Profile details, i.e. custom fields defined by the tenant (#4)
- System management: job types, locations, facility areas, relations and other lookup lists (#29)

## 3. Skills & Learning

Defining skills, assessing people against them, and tracking certifications.

- Skill assessments (#5)
- Multi-skill assessments: group activities & scenarios (#6)
- Skill quizzes (#7)
- Skill reviews (#8)
- Configurable rating scale (grades) (#9)
- Certificates (#10)
- Resources (#32). The permission exists, but no backend route uses it

## 4. Performance & Engagement

Measuring, rewarding and motivating people.

- Interactions & points (#14)
- Levels (#15)
- Competitions (#16)
- 360 feedback: questions, collection, statistics and reports (#20)
- Notes on employees (#13)

## 5. Operations & Daily Work

Day-to-day running of a location.

- Tasks (#12)
- Daily reports: building templates and submitting reports (#18)
- Check-in / check-out (#22)
- Incident reports (#23)

## 6. Reporting & Analytics

Read-only views and digests built on top of the other groups.

- Dashboards: employee, manager, statistics (#17)
- Skill assessment report (#19)
- Certificate report (#11)
- Report cards (#21)

## 7. Communication

Getting information to people.

- Announcements (#24)
- Notifications: in-app, push, email, SMS (#25)
- Automations, i.e. rule-based triggers (#26)
- Chat through TalkJS (#27)

## 8. Account, Billing & Integrations

The tenant as a customer, and its connections to outside systems.

- Company account & configuration (#31)
- Subscriptions & billing through Stripe (#33)
- Scheduling integration with When I Work (#30)
- Bug & mobile crash reports (#35)

## 9. Platform Administration (super-admin)

Tools the OneTeam360 team uses to run the platform across all tenants.

- Super-admin auth & users (#36)
- Customer management (#37)
- Platform dashboard (#38)
- Feature flags (#39)
- Impersonation (#40)
- Platform notifications (#41)

---

## Where each feature sits (#1–#41)

| Feature # | Group | | Feature # | Group |
|---|---|---|---|---|
| 1 | Identity & Access | | 22 | Operations |
| 2 | Workforce | | 23 | Operations |
| 3 | Workforce | | 24 | Communication |
| 4 | Workforce | | 25 | Communication |
| 5 | Skills & Learning | | 26 | Communication |
| 6 | Skills & Learning | | 27 | Communication |
| 7 | Skills & Learning | | 28 | Identity & Access |
| 8 | Skills & Learning | | 29 | Workforce |
| 9 | Skills & Learning | | 30 | Account, Billing & Integrations |
| 10 | Skills & Learning | | 31 | Account, Billing & Integrations |
| 11 | Reporting & Analytics | | 32 | Skills & Learning |
| 12 | Operations | | 33 | Account, Billing & Integrations |
| 13 | Performance & Engagement | | 34 | Identity & Access |
| 14 | Performance & Engagement | | 35 | Account, Billing & Integrations |
| 15 | Performance & Engagement | | 36 | Platform Administration |
| 16 | Performance & Engagement | | 37 | Platform Administration |
| 17 | Reporting & Analytics | | 38 | Platform Administration |
| 18 | Operations | | 39 | Platform Administration |
| 19 | Reporting & Analytics | | 40 | Platform Administration |
| 20 | Performance & Engagement | | 41 | Platform Administration |
| 21 | Reporting & Analytics | | | |
