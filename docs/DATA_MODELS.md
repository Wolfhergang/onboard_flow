# Data Models

Waterline models under `OneTeam360.*/api/models/`, generated 2026-12-07 from branch `staging` (`d4fe0087`).

**118 different models** in **229 files**. A model with the same name in several services is a separate file in each; their attributes may differ.

## Models

| Model | # | Services |
|---|---|---|
| `Account` | 6 | Authentication, Master, Notification, Payment, SuperAdmin, Training |
| `AccountBilling` | 1 | Payment |
| `AccountConfiguration` | 6 | Authentication, Master, Notification, Payment, SuperAdmin, Training |
| `AccountConfigurationDetail` | 6 | Authentication, Master, Notification, Payment, SuperAdmin, Training |
| `AccountSubscription` | 4 | Authentication, Payment, SuperAdmin, Training |
| `AccountSubscriptionHistory` | 1 | Payment |
| `AccountSubscriptionProduct` | 1 | Payment |
| `AccountUpdateSubscription` | 1 | Payment |
| `AccountUpdateSubscriptionProduct` | 1 | Payment |
| `AccountUserMapping` | 4 | Authentication, Master, Payment, Training |
| `AdminSettings` | 2 | Master, Payment |
| `Announcement` | 2 | Cronjobs, Notification |
| `AnnouncementEmployee` | 1 | Notification |
| `AnnouncementJobType` | 1 | Notification |
| `AnnouncementLocation` | 1 | Notification |
| `AppLog` | 1 | Payment |
| `BulkImportLog` | 2 | Master, Notification |
| `BulkImportTemp` | 2 | Master, Notification |
| `CertificateJobType` | 1 | Master |
| `CertificateStatusEnum` | 1 | Training |
| `CertificateType` | 2 | Master, Training |
| `City` | 4 | Authentication, Master, Payment, Training |
| `Competition` | 1 | Training |
| `CompetitionEmployee` | 1 | Training |
| `CompetitionJobType` | 1 | Training |
| `CompetitionLocation` | 1 | Training |
| `Country` | 5 | Authentication, Master, Notification, Payment, Training |
| `CronJob` | 5 | Cronjobs, Master, Notification, Payment, Training |
| `CronJobLog` | 5 | Cronjobs, Master, Notification, Payment, Training |
| `DynamicQuestion` | 3 | Authentication, Master, Training |
| `DynamicQuestionAnswer` | 1 | Master |
| `DynamicQuestionOption` | 1 | Master |
| `EmpCertificateHistory` | 1 | Training |
| `EmpCertification` | 2 | Master, Training |
| `EmpDynamicQuestionAnswer` | 1 | Training |
| `EmpFilter` | 1 | Training |
| `EmpJobType` | 3 | Authentication, Master, Training |
| `EmpLocation` | 3 | Authentication, Master, Training |
| `EmployeeCheckIn` | 1 | Training |
| `EmployeeInteraction` | 1 | Training |
| `EmployeeInteractionDetail` | 1 | Training |
| `EmployeeJobType` | 1 | Training |
| `EmployeeNote` | 1 | Training |
| `EmployeeNotificationPreference` | 1 | Notification |
| `EmployeePointsAudit` | 2 | Notification, Training |
| `EmployeeProfile` | 5 | Authentication, Master, Notification, Payment, Training |
| `FacilityArea` | 1 | Master |
| `FeedbackAnswer` | 1 | Training |
| `FeedbackQuestion` | 1 | Master |
| `FeedbackQuestionLocation` | 1 | Master |
| `FeedbackRatingScale` | 1 | Training |
| `Grade` | 2 | Master, Training |
| `GroupActivity` | 1 | Training |
| `GroupActivityEmployee` | 1 | Training |
| `GroupActivityJobType` | 1 | Training |
| `GroupActivityLocation` | 1 | Training |
| `GroupActivityTraining` | 1 | Training |
| `ImpactMultiplier` | 1 | Master |
| `InteractionFactor` | 2 | Master, Training |
| `InteractionFactorJobType` | 1 | Master |
| `JobType` | 4 | Authentication, Master, Notification, Training |
| `Level` | 4 | Authentication, Master, Notification, Training |
| `Locations` | 4 | Authentication, Master, Notification, Training |
| `NoteType` | 2 | Master, Training |
| `NotificationQueue` | 2 | Cronjobs, Notification |
| `NotificationQueueLog` | 2 | Cronjobs, Notification |
| `NotificationQueueMaster` | 1 | SuperAdmin |
| `NotificationQueueRecipient` | 2 | Cronjobs, Notification |
| `NotificationQueueRecipientMaster` | 1 | SuperAdmin |
| `NotificationTemplate` | 3 | Cronjobs, Master, Notification |
| `NotificationTemplateMaster` | 2 | Notification, SuperAdmin |
| `Permission` | 5 | Authentication, Master, Notification, Payment, Training |
| `PermissionModule` | 5 | Authentication, Master, Notification, Payment, Training |
| `Question` | 1 | Training |
| `QuestionOption` | 1 | Training |
| `QuestionType` | 2 | Master, Training |
| `Relation` | 1 | Master |
| `Report` | 1 | Training |
| `ReportJobType` | 1 | Training |
| `ReportLocation` | 1 | Training |
| `ReportQuestion` | 1 | Training |
| `ReportQuestionGroup` | 1 | Training |
| `ReportQuestionOption` | 1 | Training |
| `ReportSubmission` | 1 | Training |
| `ReportSubmissionDetail` | 1 | Training |
| `ReportSubmissionDetailOption` | 1 | Training |
| `ReportSubmissionEntityDetail` | 1 | Training |
| `Resource` | 1 | Master |
| `Role` | 5 | Authentication, Master, Notification, Payment, Training |
| `RolePermission` | 5 | Authentication, Master, Notification, Payment, Training |
| `Scenario` | 1 | Training |
| `ScenarioJobType` | 1 | Training |
| `ScenarioTraining` | 1 | Training |
| `ScenarioTrainingCategory` | 1 | Training |
| `SkillQuizQuestion` | 1 | Training |
| `SkillQuizQuestionOption` | 1 | Training |
| `SkillQuizSubmission` | 1 | Training |
| `State` | 4 | Authentication, Master, Payment, Training |
| `StripeWebhookEvent` | 1 | Payment |
| `Subscription` | 1 | Payment |
| `SubscriptionPlan` | 1 | Authentication |
| `SubscriptionPlanTier` | 1 | Authentication |
| `SubscriptionProduct` | 1 | Payment |
| `SystemLog` | 6 | Authentication, Master, Notification, Payment, SuperAdmin, Training |
| `TalkjsUser` | 1 | Authentication |
| `Task` | 2 | Notification, Training |
| `TaskAssignee` | 2 | Notification, Training |
| `TaskImage` | 2 | Notification, Training |
| `TaskType` | 3 | Master, Notification, Training |
| `TimeZone` | 1 | Payment |
| `Training` | 2 | Master, Training |
| `TrainingCategory` | 2 | Master, Training |
| `TrainingEmployee` | 2 | Master, Training |
| `TrainingJobType` | 1 | Master |
| `TrainingResource` | 1 | Master |
| `UserLoginLog` | 2 | Authentication, Notification |
| `Users` | 6 | Authentication, Master, Notification, Payment, SuperAdmin, Training |
| `WeightedTier` | 2 | Master, Training |

## Model files per service

| Service | Files |
|---|---|
| Training | 77 |
| Master | 49 |
| Notification | 34 |
| Payment | 28 |
| Authentication | 25 |
| SuperAdmin | 9 |
| Cronjobs | 7 |
