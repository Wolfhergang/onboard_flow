import type { ComponentType } from 'react';
import type { StepId } from '@/domain/types';
import { AnnouncementsStep } from './modules/AnnouncementsStep';
import { AutomationsStep } from './modules/AutomationsStep';
import { CertificateTypesStep } from './modules/CertificateTypesStep';
import { CompetitionsStep } from './modules/CompetitionsStep';
import { ConfigurationsStep } from './modules/ConfigurationsStep';
import { DailyReportsStep } from './modules/DailyReportsStep';
import { FeedbackStep } from './modules/FeedbackStep';
import { JobTypesStep } from './modules/JobTypesStep';
import { LevelsFactorsStep } from './modules/LevelsFactorsStep';
import { LocationsStep } from './modules/LocationsStep';
import { NoteTaskTypesStep } from './modules/NoteTaskTypesStep';
import { ProfileQuestionsStep } from './modules/ProfileQuestionsStep';
import { RolesStep } from './modules/RolesStep';
import { SkillsStep } from './modules/SkillsStep';

export const STEP_MODULES: Record<StepId, ComponentType> = {
  configurations: ConfigurationsStep,
  locations: LocationsStep,
  jobTypes: JobTypesStep,
  roles: RolesStep,
  profileQuestions: ProfileQuestionsStep,
  skills: SkillsStep,
  levelsFactors: LevelsFactorsStep,
  certificateTypes: CertificateTypesStep,
  noteTaskTypes: NoteTaskTypesStep,
  dailyReports: DailyReportsStep,
  feedback: FeedbackStep,
  competitions: CompetitionsStep,
  announcements: AnnouncementsStep,
  automations: AutomationsStep,
};
