import { useState, useCallback } from 'react';
import type {
  AppState,
  Incident,
  CAPA,
  RootCause,
  IncidentStatus,
  CAPAStatus,
  CorrectiveAction,
} from '../types';
import { loadState, saveState } from '../utils/storage';
import * as incidentService from '../services/incidentService';
import * as capaService from '../services/capaService';
import * as auditService from '../services/auditService';

const CURRENT_USER = 'Current User';

export function useAppState() {
  const [state, setState] = useState<AppState>(() => loadState());

  const commit = useCallback((next: AppState) => {
    setState(next);
    saveState(next);
  }, []);

  // ── Incidents ────────────────────────────────────────────────────────────────

  const addIncident = useCallback(
    (payload: Omit<Incident, 'id' | 'referenceNumber' | 'capaIds' | 'reportedAt' | 'updatedAt'>) => {
      const { state: s1, incident } = incidentService.createIncident(state, payload);
      const s2 = auditService.logAuditEntry(s1, {
        action: 'created',
        entityType: 'incident',
        entityId: incident.id,
        entityRef: incident.referenceNumber,
        performedBy: CURRENT_USER,
        details: `Incident created: ${incident.title}`,
      });
      commit(s2);
      return incident;
    },
    [state, commit]
  );

  const setIncidentStatus = useCallback(
    (id: string, status: IncidentStatus, previousStatus: IncidentStatus) => {
      const incident = state.incidents.find((i) => i.id === id)!;
      const s1 = incidentService.updateIncidentStatus(state, id, status);
      const s2 = auditService.logAuditEntry(s1, {
        action: 'status_changed',
        entityType: 'incident',
        entityId: id,
        entityRef: incident.referenceNumber,
        performedBy: CURRENT_USER,
        details: 'Incident status updated',
        previousValue: previousStatus,
        newValue: status,
      });
      commit(s2);
    },
    [state, commit]
  );

  const saveRootCause = useCallback(
    (incidentId: string, rc: Omit<RootCause, 'id' | 'identifiedAt'>) => {
      const incident = state.incidents.find((i) => i.id === incidentId)!;
      const s1 = incidentService.attachRootCause(state, incidentId, rc);
      const s2 = auditService.logAuditEntry(s1, {
        action: 'updated',
        entityType: 'incident',
        entityId: incidentId,
        entityRef: incident.referenceNumber,
        performedBy: CURRENT_USER,
        details: 'Root cause analysis attached to incident',
      });
      commit(s2);
    },
    [state, commit]
  );

  // ── CAPAs ────────────────────────────────────────────────────────────────────

  const addCAPA = useCallback(
    (payload: Omit<CAPA, 'id' | 'referenceNumber' | 'createdAt' | 'updatedAt'>) => {
      const { state: s1, capa } = capaService.createCAPA(state, payload);
      let s2 = auditService.logAuditEntry(s1, {
        action: 'created',
        entityType: 'capa',
        entityId: capa.id,
        entityRef: capa.referenceNumber,
        performedBy: CURRENT_USER,
        details: `${capa.type === 'corrective' ? 'Corrective' : 'Preventive'} CAPA created: ${capa.title}`,
      });
      if (capa.incidentId) {
        s2 = incidentService.linkCAPAToIncident(s2, capa.incidentId, capa.id);
        const incident = s2.incidents.find((i) => i.id === capa.incidentId);
        if (incident) {
          s2 = auditService.logAuditEntry(s2, {
            action: 'linked',
            entityType: 'capa',
            entityId: capa.id,
            entityRef: capa.referenceNumber,
            performedBy: CURRENT_USER,
            details: `CAPA linked to ${incident.referenceNumber}`,
          });
        }
      }
      commit(s2);
      return capa;
    },
    [state, commit]
  );

  const setCAPAStatus = useCallback(
    (id: string, status: CAPAStatus, previousStatus: CAPAStatus) => {
      const capa = state.capas.find((c) => c.id === id)!;
      const s1 = capaService.updateCAPAStatus(state, id, status);
      const s2 = auditService.logAuditEntry(s1, {
        action: status === 'verified' ? 'verified' : 'status_changed',
        entityType: 'capa',
        entityId: id,
        entityRef: capa.referenceNumber,
        performedBy: CURRENT_USER,
        details: `CAPA status updated`,
        previousValue: previousStatus,
        newValue: status,
      });
      commit(s2);
    },
    [state, commit]
  );

  const updateActionStatus = useCallback(
    (capaId: string, actionId: string, status: CorrectiveAction['status']) => {
      const capa = state.capas.find((c) => c.id === capaId)!;
      const s1 = capaService.updateActionStatus(state, capaId, actionId, status);
      const s2 = auditService.logAuditEntry(s1, {
        action: 'updated',
        entityType: 'capa',
        entityId: capaId,
        entityRef: capa.referenceNumber,
        performedBy: CURRENT_USER,
        details: `Action item status updated to: ${status}`,
      });
      commit(s2);
    },
    [state, commit]
  );

  return {
    state,
    addIncident,
    setIncidentStatus,
    saveRootCause,
    addCAPA,
    setCAPAStatus,
    updateActionStatus,
  };
}
