import type { CAPA, CorrectiveAction, CAPAStatus, AppState } from '../types';
import { generateId, generateRef } from '../utils/storage';

export function createCAPA(
  state: AppState,
  payload: Omit<CAPA, 'id' | 'referenceNumber' | 'createdAt' | 'updatedAt'>
): { state: AppState; capa: CAPA } {
  const now = new Date().toISOString();
  const capa: CAPA = {
    ...payload,
    id: generateId('capa'),
    referenceNumber: generateRef('CAPA', state.capas.map((c) => c.referenceNumber)),
    createdAt: now,
    updatedAt: now,
  };
  return {
    state: { ...state, capas: [...state.capas, capa] },
    capa,
  };
}

export function updateCAPA(
  state: AppState,
  id: string,
  updates: Partial<CAPA>
): AppState {
  return {
    ...state,
    capas: state.capas.map((c) =>
      c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c
    ),
  };
}

export function updateCAPAStatus(
  state: AppState,
  id: string,
  status: CAPAStatus
): AppState {
  const updates: Partial<CAPA> = { status };
  if (status === 'closed' || status === 'verified') {
    updates.completionDate = new Date().toISOString().split('T')[0];
  }
  return updateCAPA(state, id, updates);
}

export function updateActionStatus(
  state: AppState,
  capaId: string,
  actionId: string,
  status: CorrectiveAction['status']
): AppState {
  return {
    ...state,
    capas: state.capas.map((c) => {
      if (c.id !== capaId) return c;
      return {
        ...c,
        updatedAt: new Date().toISOString(),
        proposedActions: c.proposedActions.map((a) =>
          a.id === actionId
            ? {
                ...a,
                status,
                ...(status === 'completed' || status === 'verified'
                  ? { completedDate: new Date().toISOString().split('T')[0] }
                  : {}),
              }
            : a
        ),
      };
    }),
  };
}
