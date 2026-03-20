import { useState } from 'react';
import type { ActiveView, RootCause, IncidentStatus, CAPAStatus, CorrectiveAction, Incident, CAPA } from './types';
import { useAppState } from './hooks/useAppState';
import { Sidebar } from './components/Layout/Sidebar';
import { Dashboard } from './components/Dashboard/Dashboard';
import { IncidentList } from './components/Incidents/IncidentList';
import { IncidentDetail } from './components/Incidents/IncidentDetail';
import { IncidentForm } from './components/Incidents/IncidentForm';
import { CAPAList } from './components/CAPA/CAPAList';
import { CAPADetail } from './components/CAPA/CAPADetail';
import { CAPAForm } from './components/CAPA/CAPAForm';
import { AuditTrail } from './components/AuditTrail/AuditTrail';

export default function App() {
  const { state, addIncident, setIncidentStatus, saveRootCause, addCAPA, setCAPAStatus, updateActionStatus } = useAppState();
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [selectedId, setSelectedId] = useState<string | undefined>();

  const navigate = (view: ActiveView, id?: string) => {
    setActiveView(view);
    setSelectedId(id);
  };

  const openIncidents = state.incidents.filter(
    (i) => !['resolved', 'closed'].includes(i.status)
  ).length;
  const openCAPAs = state.capas.filter(
    (c) => !['verified', 'closed'].includes(c.status)
  ).length;

  // ── Resolve selected entities ───────────────────────────────────────────────
  const selectedIncident: Incident | undefined = selectedId
    ? state.incidents.find((i) => i.id === selectedId)
    : undefined;

  const selectedCAPA: CAPA | undefined = selectedId
    ? state.capas.find((c) => c.id === selectedId)
    : undefined;

  // ── Render active view ──────────────────────────────────────────────────────
  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return (
          <Dashboard
            incidents={state.incidents}
            capas={state.capas}
            onNavigate={navigate}
          />
        );

      case 'incidents':
        return (
          <IncidentList
            incidents={state.incidents}
            onNavigate={navigate}
          />
        );

      case 'incident_new':
        return (
          <IncidentForm
            onSave={(payload) => {
              addIncident(payload);
            }}
            onNavigate={navigate}
          />
        );

      case 'incident_detail':
        if (!selectedIncident) return <div style={{ padding: 32, color: 'var(--text-muted)' }}>Incident not found.</div>;
        return (
          <IncidentDetail
            incident={selectedIncident}
            linkedCAPAs={state.capas.filter((c) => selectedIncident.capaIds.includes(c.id))}
            onNavigate={navigate}
            onStatusChange={(id, status, prev) => setIncidentStatus(id, status as IncidentStatus, prev as IncidentStatus)}
            onSaveRootCause={(incidentId, rc) => saveRootCause(incidentId, rc as Omit<RootCause, 'id' | 'identifiedAt'>)}
          />
        );

      case 'capas':
        return (
          <CAPAList
            capas={state.capas}
            onNavigate={navigate}
          />
        );

      case 'capa_new':
        return (
          <CAPAForm
            incidents={state.incidents}
            defaultIncidentId={selectedId}
            onSave={(payload) => addCAPA(payload)}
            onNavigate={navigate}
          />
        );

      case 'capa_detail':
        if (!selectedCAPA) return <div style={{ padding: 32, color: 'var(--text-muted)' }}>CAPA not found.</div>;
        return (
          <CAPADetail
            capa={selectedCAPA}
            linkedIncident={
              selectedCAPA.incidentId
                ? state.incidents.find((i) => i.id === selectedCAPA.incidentId)
                : undefined
            }
            onNavigate={navigate}
            onStatusChange={(id, status, prev) => setCAPAStatus(id, status as CAPAStatus, prev as CAPAStatus)}
            onActionStatusChange={(capaId, actionId, status) =>
              updateActionStatus(capaId, actionId, status as CorrectiveAction['status'])
            }
          />
        );

      case 'audit_trail':
        return <AuditTrail entries={state.auditTrail} />;

      default:
        return null;
    }
  };

  return (
    <div className="layout">
      <Sidebar
        activeView={activeView}
        onNavigate={navigate}
        openIncidents={openIncidents}
        openCAPAs={openCAPAs}
      />
      <main className="main-area">{renderView()}</main>
    </div>
  );
}
