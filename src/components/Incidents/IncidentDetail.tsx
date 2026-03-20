import { useState } from 'react';
import {
  ArrowLeft,
  Plus,
  ChevronRight,
  AlertTriangle,
  ClipboardCheck,
  GitBranch,
  FileEdit,
} from 'lucide-react';
import type { Incident, CAPA, IncidentStatus, RootCause, ActiveView } from '../../types';
import {
  formatDateTime,
  formatDate,
  formatSeverity,
  formatIncidentStatus,
  formatIndustryCategory,
  formatRootCauseCategory,
} from '../../utils/formatters';
import { RootCauseModal } from './RootCauseModal';

interface Props {
  incident: Incident;
  linkedCAPAs: CAPA[];
  onNavigate: (view: ActiveView, id?: string) => void;
  onStatusChange: (id: string, status: IncidentStatus, prev: IncidentStatus) => void;
  onSaveRootCause: (incidentId: string, rc: Omit<RootCause, 'id' | 'identifiedAt'>) => void;
}

const STATUS_FLOW: IncidentStatus[] = [
  'open',
  'investigating',
  'root_cause_identified',
  'capa_assigned',
  'resolved',
  'closed',
];

export function IncidentDetail({
  incident,
  linkedCAPAs,
  onNavigate,
  onStatusChange,
  onSaveRootCause,
}: Props) {
  const [showRCAModal, setShowRCAModal] = useState(false);

  const currentIdx = STATUS_FLOW.indexOf(incident.status);
  const nextStatus = currentIdx < STATUS_FLOW.length - 1 ? STATUS_FLOW[currentIdx + 1] : null;

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-breadcrumb" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span
              style={{ cursor: 'pointer', color: 'var(--amber)' }}
              onClick={() => onNavigate('incidents')}
            >
              INCIDENTS
            </span>
            <ChevronRight size={10} />
            <span>{incident.referenceNumber}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('incidents')}>
              <ArrowLeft size={13} /> Back
            </button>
          </div>
        </div>
        <div className="page-header-actions">
          {!incident.rootCause && (
            <button className="btn btn-ghost btn-sm" onClick={() => setShowRCAModal(true)}>
              <GitBranch size={13} />
              Add Root Cause
            </button>
          )}
          {nextStatus && (
            <button
              className="btn btn-primary btn-sm"
              onClick={() => onStatusChange(incident.id, nextStatus, incident.status)}
            >
              Advance → {formatIncidentStatus(nextStatus)}
            </button>
          )}
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => onNavigate('capa_new')}
          >
            <Plus size={13} />
            New CAPA
          </button>
        </div>
      </div>

      <div className="page-body">
        {/* Header card */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-body">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 14 }}>
              <div>
                <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 13, color: 'var(--amber)', marginBottom: 6 }}>
                  {incident.referenceNumber}
                </div>
                <h2 style={{ lineHeight: 1.3 }}>{incident.title}</h2>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                  {incident.location}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5, alignItems: 'flex-end', flexShrink: 0 }}>
                <span className={`badge badge-${incident.severity}`}>
                  <AlertTriangle size={10} />
                  {formatSeverity(incident.severity)}
                </span>
                <span className={`badge badge-${incident.status}`}>{formatIncidentStatus(incident.status)}</span>
                <span className={`badge badge-${incident.category}`}>{formatIndustryCategory(incident.category)}</span>
              </div>
            </div>

            {/* Status pipeline */}
            <div style={{ display: 'flex', gap: 0, marginBottom: 16 }}>
              {STATUS_FLOW.map((s, i) => {
                const done = i < currentIdx;
                const active = i === currentIdx;
                return (
                  <div
                    key={s}
                    style={{
                      flex: 1,
                      padding: '5px 8px',
                      background: active ? 'var(--amber-dim)' : done ? 'var(--green-dim)' : 'var(--surface-0)',
                      borderTop: `2px solid ${active ? 'var(--amber)' : done ? 'var(--green)' : 'var(--border)'}`,
                      fontSize: 10,
                      fontWeight: 600,
                      textAlign: 'center',
                      color: active ? 'var(--amber)' : done ? 'var(--green)' : 'var(--text-muted)',
                      letterSpacing: '0.04em',
                      textTransform: 'uppercase',
                    }}
                  >
                    {formatIncidentStatus(s)}
                  </div>
                );
              })}
            </div>

            <div style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
              {incident.description}
            </div>
          </div>
        </div>

        <div className="detail-grid">
          {/* Left column */}
          <div className="stack">
            {/* Metadata */}
            <div className="card">
              <div className="card-header">
                <h3>Incident Details</h3>
              </div>
              <div className="card-body detail-fields-grid">
                <div className="detail-field">
                  <div className="detail-field-label">Reported By</div>
                  <div className="detail-field-value">{incident.reportedBy}</div>
                </div>
                <div className="detail-field">
                  <div className="detail-field-label">Reported At</div>
                  <div className="detail-field-value">{formatDateTime(incident.reportedAt)}</div>
                </div>
                <div className="detail-field">
                  <div className="detail-field-label">Assigned To</div>
                  <div className="detail-field-value">{incident.assignedTo}</div>
                </div>
                <div className="detail-field">
                  <div className="detail-field-label">Last Updated</div>
                  <div className="detail-field-value">{formatDateTime(incident.updatedAt)}</div>
                </div>
              </div>
            </div>

            {/* Root Cause Analysis */}
            <div className="card">
              <div className="card-header">
                <div className="flex-gap-1">
                  <GitBranch size={13} style={{ color: 'var(--text-muted)' }} />
                  <h3>Root Cause Analysis</h3>
                </div>
                {!incident.rootCause && (
                  <button className="btn btn-ghost btn-sm" onClick={() => setShowRCAModal(true)}>
                    <FileEdit size={12} /> Add RCA
                  </button>
                )}
              </div>
              {incident.rootCause ? (
                <div className="card-body stack-sm">
                  <div className="detail-fields-grid">
                    <div className="detail-field">
                      <div className="detail-field-label">Category</div>
                      <div className="detail-field-value">
                        <span className="chip">{formatRootCauseCategory(incident.rootCause.category)}</span>
                      </div>
                    </div>
                    <div className="detail-field">
                      <div className="detail-field-label">Identified By</div>
                      <div className="detail-field-value">{incident.rootCause.identifiedBy}</div>
                    </div>
                    <div className="detail-field" style={{ gridColumn: '1 / -1' }}>
                      <div className="detail-field-label">Root Cause</div>
                      <div className="detail-field-value" style={{ lineHeight: 1.6 }}>
                        {incident.rootCause.description}
                      </div>
                    </div>
                  </div>

                  {incident.rootCause.fiveWhys.length > 0 && (
                    <div>
                      <div className="section-title">5-Why Analysis</div>
                      <div className="five-whys">
                        {incident.rootCause.fiveWhys.map((w, i) => (
                          <div className="why-item" key={i}>
                            <span className="why-num">W{i + 1}</span>
                            <span className="why-text">{w}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="empty-state" style={{ padding: 30 }}>
                  <GitBranch size={22} />
                  <div className="empty-state-title">No root cause analysis yet</div>
                  <div className="empty-state-sub">Document findings to advance the investigation</div>
                </div>
              )}
            </div>
          </div>

          {/* Right column */}
          <div className="stack">
            {/* Traceability */}
            <div className="card">
              <div className="card-header">
                <h3>Traceability Chain</h3>
              </div>
              <div className="card-body">
                <div className="trace-chain">
                  <div className="trace-node">
                    <AlertTriangle size={12} style={{ color: 'var(--red)' }} />
                    <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 12 }}>
                      {incident.referenceNumber}
                    </span>
                  </div>
                  {incident.rootCause && (
                    <>
                      <span className="trace-arrow">→</span>
                      <div className="trace-node">
                        <GitBranch size={12} style={{ color: 'var(--purple)' }} />
                        <span style={{ fontSize: 12 }}>RCA</span>
                      </div>
                    </>
                  )}
                  {incident.capaIds.length > 0 && (
                    <>
                      <span className="trace-arrow">→</span>
                      <div className="trace-node">
                        <ClipboardCheck size={12} style={{ color: 'var(--blue)' }} />
                        <span style={{ fontSize: 12 }}>{incident.capaIds.length} CAPA{incident.capaIds.length > 1 ? 's' : ''}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Linked CAPAs */}
            <div className="card">
              <div className="card-header">
                <div className="flex-gap-1">
                  <ClipboardCheck size={13} style={{ color: 'var(--text-muted)' }} />
                  <h3>Linked CAPAs</h3>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('capa_new')}>
                  <Plus size={12} /> Link New
                </button>
              </div>
              {linkedCAPAs.length === 0 ? (
                <div className="empty-state" style={{ padding: 24 }}>
                  <ClipboardCheck size={20} />
                  <div className="empty-state-title">No CAPAs linked</div>
                </div>
              ) : (
                <div>
                  {linkedCAPAs.map((c) => (
                    <div
                      key={c.id}
                      style={{
                        padding: '10px 16px',
                        borderBottom: '1px solid var(--border)',
                        cursor: 'pointer',
                      }}
                      onClick={() => onNavigate('capa_detail', c.id)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 11, color: 'var(--amber)' }}>
                          {c.referenceNumber}
                        </span>
                        <span className={`badge badge-${c.status}`} style={{ fontSize: 10 }}>
                          {c.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', marginTop: 3 }}>
                        {c.title}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                        Due: {formatDate(c.targetDate)} · {c.type}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showRCAModal && (
        <RootCauseModal
          incident={incident}
          onSave={(rc) => {
            onSaveRootCause(incident.id, rc);
            setShowRCAModal(false);
          }}
          onClose={() => setShowRCAModal(false)}
        />
      )}
    </div>
  );
}
