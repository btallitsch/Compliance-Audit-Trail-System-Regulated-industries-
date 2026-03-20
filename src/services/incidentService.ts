import type { Incident, RootCause, IncidentStatus, AppState } from '../types';
import { generateId, generateRef } from '../utils/storage';

export function createIncident(
  state: AppState,
  payload: Omit<Incident, 'id' | 'referenceNumber' | 'capaIds' | 'reportedAt' | 'updatedAt'>
): { state: AppState; incident: Incident } {
  const now = new Date().toISOString();
  const incident: Incident = {
    ...payload,
    id: generateId('inc'),
    referenceNumber: generateRef('INC', state.incidents.map((i) => i.referenceNumber)),
    capaIds: [],
    reportedAt: now,
    updatedAt: now,
  };
  return {
    state: { ...state, incidents: [...state.incidents, incident] },
    incident,
  };
}

export function updateIncident(
  state: AppState,
  id: string,
  updates: Partial<Incident>
): AppState {
  return {
    ...state,
    incidents: state.incidents.map((i) =>
      i.id === id ? { ...i, ...updates, updatedAt: new Date().toISOString() } : i
    ),
  };
}

export function attachRootCause(
  state: AppState,
  incidentId: string,
  rc: Omit<RootCause, 'id' | 'identifiedAt'>
): AppState {
  const now = new Date().toISOString();
  const rootCause: RootCause = {
    ...rc,
    id: generateId('rc'),
    identifiedAt: now,
  };
  return updateIncident(state, incidentId, {
    rootCause,
    status: 'root_cause_identified',
  });
}

export function updateIncidentStatus(
  state: AppState,
  id: string,
  status: IncidentStatus
): AppState {
  return updateIncident(state, id, { status });
}

export function linkCAPAToIncident(
  state: AppState,
  incidentId: string,
  capaId: string
): AppState {
  return {
    ...state,
    incidents: state.incidents.map((i) =>
      i.id === incidentId
        ? {
            ...i,
            capaIds: [...i.capaIds, capaId],
            status: 'capa_assigned' as IncidentStatus,
            updatedAt: new Date().toISOString(),
          }
        : i
    ),
  };
}
