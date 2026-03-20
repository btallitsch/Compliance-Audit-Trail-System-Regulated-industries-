import type { AuditEntry, AuditAction, EntityType, AppState } from '../types';
import { generateId } from '../utils/storage';

interface LogParams {
  action: AuditAction;
  entityType: EntityType;
  entityId: string;
  entityRef: string;
  performedBy: string;
  details: string;
  previousValue?: string;
  newValue?: string;
}

export function logAuditEntry(state: AppState, params: LogParams): AppState {
  const entry: AuditEntry = {
    id: generateId('aud'),
    timestamp: new Date().toISOString(),
    ...params,
  };
  return {
    ...state,
    auditTrail: [entry, ...state.auditTrail],
  };
}
