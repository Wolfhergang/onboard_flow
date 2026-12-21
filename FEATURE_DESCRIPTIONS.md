# Suggested Feature Descriptions

Suggested copy for the feature picker (`/features`). Each entry shows the current text in `src/domain/catalog/features.ts` and a suggested replacement written for the tenant admin choosing features during onboarding.

Feature numbers (#n) match the rows in [`docs/FEATURES.md`](docs/FEATURES.md). **Setup steps** are the optional onboarding steps the feature adds on top of the core steps (Configurations, Locations, Job types, Roles), which are always required.

---

## Account & Configuration

**Group (current):** Company-wide settings and account configuration.
**Group (suggested):** Your company's account details and the settings that apply across every location and team member.

### #31 Company account & configuration

- **Current:** Company-wide settings.
- **Suggested:** Set your company's name, contact details and global preferences, such as whether managers can see all locations and job types and whether admins can impersonate team members.
- **Setup steps:** none (core only)

---

## Identity & Access

**Group (current):** Who can sign in, and what they are allowed to do once signed in.
**Group (suggested):** Control who can sign in and what each person is allowed to see and do.

### #28 Roles & permissions

- **Current:** Roles and what each role can do.
- **Suggested:** Create roles such as Manager or Team Member and choose exactly which screens and actions each role can access.
- **Setup steps:** none (core only)

---

## Workforce Management

**Group (current):** The people records the rest of the product is built on.
**Group (suggested):** Your team member records: who works for you, where, and in what job. Every other feature builds on this.

### #2 Team directory

- **Current:** Add, edit, activate and reinvite team members.
- **Suggested:** Keep a searchable list of everyone on your team. Add people one at a time or by bulk import, send or resend invitations, and deactivate people who leave.
- **Setup steps:** none (core only)

### #3 Employee profile

- **Current:** Tasks, notes, certificates, assessments and points per person.
- **Suggested:** A single page per team member showing their tasks, notes, certificates, skill assessments, points and interaction history.
- **Setup steps:** none (core only)

### #4 Profile details

- **Current:** Custom profile fields defined by your company.
- **Suggested:** Add your own questions to team member profiles, such as shirt size or emergency contact, with free-text or multiple-choice answers.
- **Setup steps:** Profile questions

### #29 System management

- **Current:** Job types, locations and other lookup lists.
- **Suggested:** Manage the lists used everywhere else in the product: locations, job types, facility areas, departments, relations and task types.
- **Setup steps:** none (core only)

---

## Operations & Daily Work

**Group (current):** Day-to-day running of a location.
**Group (suggested):** Tools that help each location run its shifts and keep track of daily work.

### #12 Tasks

- **Current:** Create, assign and complete tasks.
- **Suggested:** Create one-off or scheduled tasks, assign them to one or more team members, attach photos and track completion. Tasks can be private and exported to CSV or Excel.
- **Setup steps:** Note & task types

### #18 Daily reports

- **Current:** Report templates submitted by team members.
- **Suggested:** Build checklist-style report templates for each location and job type. Team members fill them in every day, and managers review history and receive a digest email.
- **Setup steps:** Daily report templates

### #22 Check-in / check-out

- **Current:** Team member check-in and check-out.
- **Suggested:** Let team members check in when a shift starts and check out when it ends. Managers can review check-in requests, and forgotten check-outs close automatically.
- **Setup steps:** none (core only)

---

## Communication

**Group (current):** Getting information to people.
**Group (suggested):** Reach the right people at the right time.

### #24 Announcements

- **Current:** Announcements targeted by location, job type and person.
- **Suggested:** Send news and updates to specific locations, job types or individual team members, right away or at a scheduled time.
- **Setup steps:** Announcements

### #25 Notifications

- **Current:** In-app, push, email and SMS notifications.
- **Suggested:** Keep team members informed through in-app alerts, mobile push, email and SMS. Each person chooses which channels they want.
- **Setup steps:** none (core only)

---

## Skills & Learning

**Group (current):** Defining skills, assessing people against them, and tracking certifications.
**Group (suggested):** Define the skills your team needs, check who has them, and keep certifications up to date.

### #5 Skill assessments

- **Current:** Assess team members on skills, with retests and references.
- **Suggested:** Organise the skills each job requires into categories, attach photo and video references, and rate team members against them, including retests when someone needs another try.
- **Setup steps:** Skills

### #6 Multi-skill assessments

- **Current:** Assess several people on several skills at once.
- **Suggested:** Assess a group of team members on several skills in one session, and save the setup as a reusable scenario for next time.
- **Setup steps:** Skills

### #7 Skill quizzes

- **Current:** Quiz questions attached to skills.
- **Suggested:** Attach multiple-choice quizzes to skills so team members can show what they know before or alongside a hands-on assessment.
- **Setup steps:** Skills

### #8 Skill reviews

- **Current:** Assign a skill review to a team member as a task.
- **Suggested:** Ask a team member to review a skill by sending it to them as a task, so refreshers show up in their normal to-do list.
- **Setup steps:** Skills

### #10 Certificates

- **Current:** Certificate types, assignment, review and expiry.
- **Suggested:** Define the certificates your team must hold, such as food safety or first aid. Track who holds each one, review uploads and get reminders before they expire.
- **Setup steps:** Certificate types

---

## Performance & Engagement

**Group (current):** Measuring, rewarding and motivating people.
**Group (suggested):** Recognise good work, give feedback and keep your team motivated.

### #13 Notes

- **Current:** Public and private notes on team members.
- **Suggested:** Record observations about team members by note type. Notes can be shared with the team member or kept private for managers.
- **Setup steps:** Note & task types

### #14 Interactions & points

- **Current:** Rate interactions and track points.
- **Suggested:** Rate day-to-day interactions with team members on factors you choose. Each rating earns points, with a full history and manual adjustments.
- **Setup steps:** Levels & interaction factors

### #15 Levels

- **Current:** Levels team members progress through with points.
- **Suggested:** Define levels, such as Bronze, Silver and Gold, that team members move up through as they earn points.
- **Setup steps:** Levels & interaction factors

### #16 Competitions

- **Current:** Competitions by location and job type.
- **Suggested:** Run time-limited points competitions between team members at chosen locations and job types, with a live leaderboard and automatic close at the end date.
- **Setup steps:** Levels & interaction factors, Competitions

### #20 360 feedback

- **Current:** Feedback about managers and locations.
- **Suggested:** Ask team members for feedback about their managers and locations, named or anonymous. Managers see reports, statistics and a weekly digest.
- **Setup steps:** 360 feedback questions

---

## Reporting & Analytics

**Group (current):** Read-only views and digests built on top of the other groups.
**Group (suggested):** Dashboards and reports that sum up what is happening across your team.

### #17 Dashboards

- **Current:** Employee and manager dashboards, statistics.
- **Suggested:** Give team members a personal dashboard of their points and progress, and give managers a view of performance and statistics across their team.
- **Setup steps:** Levels & interaction factors

### #19 Skill assessment report

- **Current:** Assessment report list and export.
- **Suggested:** See who has been assessed on which skills and how they scored, filter by location or job type, and export to Excel.
- **Setup steps:** Skills

### #11 Certificate report

- **Current:** Certificate report, export and monthly digest.
- **Suggested:** See which certificates are valid, expiring or missing across the team, export the list, and receive a monthly summary by email.
- **Setup steps:** Certificate types

---

## Appendix: tenant features not offered in the picker

These are left out of the picker (always on, feature-flagged, out of scope, or no route). Suggested descriptions are here in case they are added later.

| #   | Feature                              | Why excluded    | Suggested description                                                                                           |
| --- | ------------------------------------ | --------------- | --------------------------------------------------------------------------------------------------------------- |
| 1   | Authentication & account access      | Always on       | Sign in securely, reset forgotten passwords and switch between admin and team member views.                     |
| 9   | Configurable rating scale (grades)   | Feature-flagged | Choose how many levels your rating scale has and how much each level is worth when scoring skills and feedback. |
| 21  | Report cards                         | Out of scope    | A summary card for each team member with drill-down into the details behind each score.                         |
| 23  | Incident reports                     | Feature-flagged | Log workplace incidents with location, area, photos and statements, and alert the right people straight away.   |
| 27  | Chat                                 | Feature-flagged | Message team members directly or in group conversations inside the app.                                         |
| 30  | Scheduling integration (When I Work) | Out of scope    | Connect When I Work to sync team members, locations and shifts, and clock in and out from your schedule.        |
| 32  | Resources                            | No route        | A library of documents and links your team can refer to, organised alongside the skills they support.           |
| 33  | Subscriptions & billing              | Billing         | Manage your OneTeam360 plan, payment methods and invoices.                                                      |
| 34  | Public API exposure                  | API             | Generate API keys so your own systems can connect to OneTeam360.                                                |
| 35  | Bug & mobile crash reports           | Internal        | Automatically send error and crash details to the OneTeam360 team so issues get fixed faster.                   |
