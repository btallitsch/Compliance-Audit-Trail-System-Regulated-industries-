// ─── Enums / Unions ──────────────────────────────────────────────────────────

export type Severity = 'critical' | 'major' | 'minor' | 'observation';

export type IncidentStatus =
  | 'open'
  | 'investigating'
  | 'root_cause_identified'
  | 'capa_assigned'
  | 'resolved'
  | 'closed';

export type CAPAStatus =
  | 'draft'
  | 'open'
  | 'in_progress'
  | 'pending_verification'
  | 'verified'
  | 'closed';

export type CAPAType = 'corrective' | 'preventive';

export type CAPAPriority = 'critical' | 'high' | 'medium' | 'low';

export type RootCauseCategory =
  | 'human_error'
  | 'process'
  | 'equipment'
  | 'material'
  | 'environment'
  | 'measurement';

export type AuditAction =
  | 'created'
  | 'updated'
  | 'status_changed'
  | 'assigned'
  | 'closed'
  | 'linked'
  | 'deleted'
  | 'verified';

export type EntityType = 'incident' | 'capa' | 'root_cause';

export type IndustryCategory = 'water_systems' | 'medical_devices' | 'industrial_equipment';

// ─── Core Entities ────────────────────────────────────────────────────────────

export interface RootCause {
  id: string;
  category: RootCauseCategory;
  description: string;
  fiveWhys: string[];
  identifiedBy: string;
  identifiedAt: string;
}

export interface CorrectiveAction {
  id: string;
  description: string;
  dueDate: string;
  completedDate?: string;
  assignedTo: string;
  status: 'pending' | 'in_progress' | 'completed' | 'verified';
}

export interface Incident {
  id: string;
  referenceNumber: string;
  title: string;
  description: string;
  severity: Severity;
  status: IncidentStatus;
  category: IndustryCategory;
  location: string;
  reportedBy: string;
  reportedAt: string;
  assignedTo: string;
  rootCause?: RootCause;
  capaIds: string[];
  updatedAt: string;
}

export interface CAPA {
  id: string;
  referenceNumber: string;
  type: CAPAType;
  title: string;
  description: string;
  status: CAPAStatus;
  incidentId?: string;
  priority: CAPAPriority;
  rootCauseSummary: string;
  proposedActions: CorrectiveAction[];
  effectivenessVerification: string;
  targetDate: string;
  completionDate?: string;
  createdBy: string;
  createdAt: string;
  assignedTo: string;
  updatedAt: string;
  regulatoryRequirement?: string;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  action: AuditAction;
  entityType: EntityType;
  entityId: string;
  entityRef: string;
  performedBy: string;
  details: string;
  previousValue?: string;
  newValue?: string;
}

// ─── App State ────────────────────────────────────────────────────────────────

export type ActiveView =
  | 'dashboard'
  | 'incidents'
  | 'incident_detail'
  | 'incident_new'
  | 'capas'
  | 'capa_detail'
  | 'capa_new'
  | 'audit_trail';

export interface AppState {
  incidents: Incident[];
  capas: CAPA[];
  auditTrail: AuditEntry[];
}
