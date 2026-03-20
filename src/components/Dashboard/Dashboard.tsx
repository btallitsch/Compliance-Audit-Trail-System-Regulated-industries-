import { AlertTriangle, ClipboardCheck, CheckCircle2, Clock } from 'lucide-react';
import type { Incident, CAPA, ActiveView } from '../../types';
import { formatDateTime, formatIncidentStatus, formatCAPAStatus, formatSeverity } from '../../utils/formatters';

interface Props {
  incidents: Incident[];
  capas: CAPA[];
  onNavigate: (view: ActiveView, id?: string) => void;
}

export function Dashboard({ incidents, capas, onNavigate }: Props) {
  const openIncidents = incidents.filter(
    (i) => !['resolved', 'closed'].includes(i.status)
  );
  const criticalIncidents = incidents.filter((i) => i.severity === 'critical' && !['resolved', 'closed'].includes(i.status));
  const openCAPAs = capas.filter((c) => !['closed', 'verified'].includes(c.status));
  const verifiedCAPAs = capas.filter((c) => c.status === 'verified' || c.status === 'closed');

  const overdueActions = capas.flatMap((c) =>
    c.proposedActions.filter(
      (a) => a.status !== 'completed' && a.status !== 'verified' && new Date(a.dueDate) < new Date()
    )
  ).length;

  const recentIncidents = [...incidents]
    .sort((a, b) => new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime())
    .slice(0, 5);

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-breadcrumb">OVERVIEW</div>
          <h1>Compliance Dashboard</h1>
        </div>
      </div>

      <div className="page-body stack">
        {/* KPIs */}
        <div className="kpi-grid">
          <div className="kpi-tile kpi-red">
            <div className="kpi-tile-label">Open Incidents</div>
            <div className="kpi-tile-value" style={{ color: openIncidents.length > 0 ? 'var(--red)' : 'var(--green)' }}>
              {openIncidents.length}
            </div>
            <div className="kpi-tile-sub">{criticalIncidents.length} critical · {incidents.length} total</div>
          </div>
          <div className="kpi-tile kpi-amber">
            <div className="kpi-tile-label">Active CAPAs</div>
            <div className="kpi-tile-value" style={{ color: 'var(--amber)' }}>{openCAPAs.length}</div>
            <div className="kpi-tile-sub">{capas.length} total CAPAs</div>
          </div>
          <div className="kpi-tile kpi-blue">
            <div className="kpi-tile-label">Overdue Actions</div>
            <div className="kpi-tile-value" style={{ color: overdueActions > 0 ? 'var(--red)' : 'var(--green)' }}>
              {overdueActions}
            </div>
            <div className="kpi-tile-sub">action items past due date</div>
          </div>
          <div className="kpi-tile kpi-green">
            <div className="kpi-tile-label">Verified CAPAs</div>
            <div className="kpi-tile-value" style={{ color: 'var(--green)' }}>{verifiedCAPAs.length}</div>
            <div className="kpi-tile-sub">effectiveness confirmed</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {/* Recent Incidents */}
          <div className="card">
            <div className="card-header">
              <div className="flex-gap-1">
                <AlertTriangle size={14} style={{ color: 'var(--amber)' }} />
                <h3>Recent Incidents</h3>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('incidents')}>
                View All
              </button>
            </div>
            <div>
              {recentIncidents.map((inc) => (
                <div
                  key={inc.id}
                  style={{
                    padding: '10px 18px',
                    borderBottom: '1px solid var(--border)',
                    cursor: 'pointer',
                    transition: 'background 0.12s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-2)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  onClick={() => onNavigate('incident_detail', inc.id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontSize: 12, fontFamily: 'IBM Plex Mono, monospace', color: 'var(--amber)', marginBottom: 2 }}>
                        {inc.referenceNumber}
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {inc.title}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                        {formatDateTime(inc.reportedAt)}
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 3, alignItems: 'flex-end', flexShrink: 0 }}>
                      <span className={`badge badge-${inc.severity}`}>{formatSeverity(inc.severity)}</span>
                      <span className={`badge badge-${inc.status}`}>{formatIncidentStatus(inc.status)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CAPA Status Overview */}
          <div className="card">
            <div className="card-header">
              <div className="flex-gap-1">
                <ClipboardCheck size={14} style={{ color: 'var(--blue)' }} />
                <h3>CAPA Overview</h3>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('capas')}>
                View All
              </button>
            </div>
            <div>
              {capas.slice(0, 5).map((c) => {
                const totalActions = c.proposedActions.length;
                const completedActions = c.proposedActions.filter(
                  (a) => a.status === 'completed' || a.status === 'verified'
                ).length;
                const pct = totalActions > 0 ? Math.round((completedActions / totalActions) * 100) : 0;
                return (
                  <div
                    key={c.id}
                    style={{ padding: '10px 18px', borderBottom: '1px solid var(--border)', cursor: 'pointer', transition: 'background 0.12s' }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-2)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    onClick={() => onNavigate('capa_detail', c.id)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 12, color: 'var(--amber)' }}>{c.referenceNumber}</span>
                      <span className={`badge badge-${c.status}`}>{formatCAPAStatus(c.status)}</span>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {c.title}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="progress-bar" style={{ flex: 1 }}>
                        <div
                          className="progress-bar-fill"
                          style={{
                            width: `${pct}%`,
                            background: pct === 100 ? 'var(--green)' : pct > 50 ? 'var(--blue)' : 'var(--amber)',
                          }}
                        />
                      </div>
                      <span style={{ fontSize: 11, fontFamily: 'IBM Plex Mono, monospace', color: 'var(--text-secondary)', flexShrink: 0 }}>
                        {completedActions}/{totalActions}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Compliance Status */}
        <div className="card">
          <div className="card-header">
            <div className="flex-gap-1">
              <Clock size={14} style={{ color: 'var(--text-muted)' }} />
              <h3>Compliance Status by Category</h3>
            </div>
          </div>
          <div className="card-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            {(['water_systems', 'medical_devices', 'industrial_equipment'] as const).map((cat) => {
              const catIncidents = incidents.filter((i) => i.category === cat);
              const openCat = catIncidents.filter((i) => !['resolved', 'closed'].includes(i.status));
              const catLabel = { water_systems: 'Water Systems', medical_devices: 'Medical Devices', industrial_equipment: 'Industrial Equip.' }[cat];
              const catRegs = { water_systems: 'Safe Drinking Water Act', medical_devices: 'FDA 21 CFR Part 820', industrial_equipment: 'ISO 14001' }[cat];
              return (
                <div
                  key={cat}
                  style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 6, padding: '14px' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{catLabel}</span>
                    {openCat.length === 0 ? (
                      <CheckCircle2 size={14} style={{ color: 'var(--green)' }} />
                    ) : (
                      <AlertTriangle size={14} style={{ color: 'var(--amber)' }} />
                    )}
                  </div>
                  <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 22, fontWeight: 600, color: openCat.length > 0 ? 'var(--amber)' : 'var(--green)', marginBottom: 4 }}>
                    {openCat.length > 0 ? `${openCat.length} Open` : 'Clear'}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{catRegs}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{catIncidents.length} total incidents</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
