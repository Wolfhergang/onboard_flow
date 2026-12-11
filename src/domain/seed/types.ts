export interface PermissionModule {
  id: number;
  name: string;
  code: string;
  sequence: number;
}

export interface Permission {
  id: number;
  moduleId: number;
  /** 0 = top-level. A child can only be granted when its parent is granted. */
  parentId: number;
  name: string;
  code: string;
  description: string;
  sequence: number;
}

export interface SeedRole {
  id: number;
  name: string;
  description: string;
  dashboard: 'Manager' | 'Employee';
  trackPendingInteractions: boolean;
  permissionIds: number[];
}

export interface SeedLevel {
  id: number;
  level: number;
  name: string;
  description: string;
  pointRangeFrom: number;
  pointRangeTo: number;
  range: number;
}

export interface SeedInteractionFactor {
  id: number;
  name: string;
  description: string;
  weightedTierId: number;
  jobTypeIds: string[];
}

export interface SeedNoteType {
  id: number;
  name: string;
  description: string;
  weightedTierId: number;
  impactMultiplierId: number;
  isDefault: boolean;
  sendNotification: boolean;
  notifyManagementUser: boolean;
  readAcknowledgement: boolean;
}

export interface QuestionType {
  id: number;
  title: string;
  fieldType: 'RadioButton' | 'Checkbox' | 'TextField' | 'DynamicEntry' | 'FileAttachment' | string;
}

export interface Relation {
  id: number;
  code: string;
  name: string;
}

export interface Grade {
  id: number;
  name: string;
  score: number;
  color: string;
  classification: string;
}
