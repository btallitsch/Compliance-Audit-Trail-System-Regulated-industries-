import type {
  Severity,
  IncidentStatus,
  CAPAStatus,
  CAPAType,
  CAPAPriority,
  RootCauseCategory,
  IndustryCategory,
  AuditAction,
} from '../types';

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatSeverity(s: Severity): string {
  const map: Record<Severity, string> = {
    critical: 'Critical',
    major: 'Major',
    minor: 'Minor',
    observation: 'Observation',
  };
  return map[s];
}

export function formatIncidentStatus(s: IncidentStatus): string {
  const map: Record<IncidentStatus, string> = {
    open: 'Open',
    investigating: 'Investigating',
    root_cause_identified: 'Root Cause ID',
    capa_assigned: 'CAPA Assigned',
    resolved: 'Resolved',
    closed: 'Closed',
  };
  return map[s];
}

export function formatCAPAStatus(s: CAPAStatus): string {
  const map: Record<CAPAStatus, string> = {
    draft: 'Draft',
    open: 'Open',
    in_progress: 'In Progress',
    pending_verification: 'Pending Verification',
    verified: 'Verified',
    closed: 'Closed',
  };
  return map[s];
}

export function formatCAPAType(t: CAPAType): string {
  return t === 'corrective' ? 'Corrective' : 'Preventive';
}

export function formatPriority(p: CAPAPriority): string {
  const map: Record<CAPAPriority, string> = {
    critical: 'Critical',
    high: 'High',
    medium: 'Medium',
    low: 'Low',
  };
  return map[p];
}

export function formatRootCauseCategory(c: RootCauseCategory): string {
  const map: Record<RootCauseCategory, string> = {
    human_error: 'Human Error',
    process: 'Process',
    equipment: 'Equipment',
    material: 'Material',
    environment: 'Environment',
    measurement: 'Measurement',
  };
  return map[c];
}

export function formatIndustryCategory(c: IndustryCategory): string {
  const map: Record<IndustryCategory, string> = {
    water_systems: 'Water Systems',
    medical_devices: 'Medical Devices',
    industrial_equipment: 'Industrial Equipment',
  };
  return map[c];
}

export function formatAuditAction(a: AuditAction): string {
  const map: Record<AuditAction, string> = {
    created: 'Created',
    updated: 'Updated',
    status_changed: 'Status Changed',
    assigned: 'Assigned',
    closed: 'Closed',
    linked: 'Linked',
    deleted: 'Deleted',
    verified: 'Verified',
  };
  return map[a];
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function daysUntil(iso: string): number {
  const diff = new Date(iso).getTime() - Date.now();
  return Math.ceil(diff / 86400000);
}
