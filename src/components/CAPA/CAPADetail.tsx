import { ArrowLeft, ChevronRight, AlertTriangle, ClipboardCheck, Scale } from 'lucide-react';
import type { CAPA, Incident, CAPAStatus, CorrectiveAction, ActiveView } from '../../types';
import {
  formatDate,
  formatDateTime,
  formatCAPAStatus,
  formatCAPAType,
  formatPriority,
} from '../../utils/formatters';

interface Props {
  capa: CAPA;
  linkedIncident?: Incident;
  onNavigate: (view: ActiveView, id?: string) => void;
  onStatusChange: (id: string, status: CAPAStatus, prev: CAPAStatus) => void;
  onActionStatusChange: (capaId: string, actionId: string, status: CorrectiveAction['status']) => void;
}

const STATUS_FLOW: CAPAStatus[] = [
  'draft',
  'open',
  'in_progress',
  'pending_verification',
  'verified',
  'closed',
];

const ACTION_STATUSES: CorrectiveAction['status'][] = ['pending', 'in_progress', 'completed', 'verified'];

const ACTION_STATUS_COLORS: Record<CorrectiveAction['status'], string> = {
  pending: 'var(--text-muted)',
  in_progress: 'var(--blue)',
  completed: 'var(--green)',
  verified: 'var(--green)',
};

export function CAPADetail({
  capa,
  linkedIncident,
  onNavigate,
  onStatusChange,
  onActionStatusChange,
}: Props) {
  const currentIdx = STATUS_FLOW.indexOf(capa.status);
  const nextStatus = currentIdx < STATUS_FLOW.length - 1 ? STATUS_FLOW[currentIdx + 1] : null;

  const totalActions = capa.proposedActions.length;
  const doneActions = capa.proposedActions.filter(
    (a) => a.status === 'completed' || a.status === 'verified'
  ).length;
  const pct = totalActions > 0 ? Math.round((doneActions / totalActions) * 100) : 0;
  const overdue = new Date(capa.targetDate) < new Date() && !['verified', 'closed'].includes(capa.status);

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div
            className="page-breadcrumb"
            style={{ display: 'flex', alignItems: 'center', gap: 4 }}
          >
            <span
              style={{ cursor: 'pointer', color: 'var(--amber)' }}
              onClick={() => onNavigate('capas')}
            >
              CAPA WORKFLOWS
            </span>
            <ChevronRight size={10} />
            <span>{capa.referenceNumber}</span>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('capas')}>
            <ArrowLeft size={13} /> Back
          </button>
        </div>
        <div className="page-header-actions">
          {nextStatus && (
            <button
              className="btn btn-primary btn-sm"
              onClick={() => onStatusChange(capa.id, nextStatus, capa.status)}
            >
              Advance → {formatCAPAStatus(nextStatus)}
            </button>
          )}
        </div>
      </div>

      <div className="page-body">
        {/* Header card */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-body">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 14 }}>
              <div>
                <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 13, color: 'var(--amber)', marginBottom: 6 }}>
                  {capa.referenceNumber}
                </div>
                <h2 style={{ lineHeight: 1.3 }}>{capa.title}</h2>
                {capa.regulatoryRequirement && (
                  <div className="regulatory-tag" style={{ marginTop: 8, display: 'inline-flex' }}>
                    <Scale size={11} />
                    {capa.regulatoryRequirement}
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5, alignItems: 'flex-end', flexShrink: 0 }}>
                <span className={`badge badge-${capa.type}`}>{formatCAPAType(capa.type)}</span>
                <span className={`badge badge-priority-${capa.priority}`}>{formatPriority(capa.priority)}</span>
                <span className={`badge badge-${capa.status}`}>{formatCAPAStatus(capa.status)}</span>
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
                      padding: '5px 6px',
                      background: active ? 'var(--amber-dim)' : done ? 'var(--green-dim)' : 'var(--surface-0)',
                      borderTop: `2px solid ${active ? 'var(--amber)' : done ? 'var(--green)' : 'var(--border)'}`,
                      fontSize: 10,
                      fontWeight: 600,
                      textAlign: 'center',
                      color: active ? 'var(--amber)' : done ? 'var(--green)' : 'var(--text-muted)',
                      letterSpacing: '0.03em',
                      textTransform: 'uppercase',
                    }}
                  >
                    {formatCAPAStatus(s)}
                  </div>
                );
              })}
            </div>

            {/* Progress */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <div className="progress-bar" style={{ flex: 1, height: 6 }}>
                <div
                  className="progress-bar-fill"
                  style={{
                    width: `${pct}%`,
                    background: pct === 100 ? 'var(--green)' : pct > 50 ? 'var(--blue)' : 'var(--amber)',
                  }}
                />
              </div>
              <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 12, color: 'var(--text-secondary)', flexShrink: 0 }}>
                {doneActions}/{totalActions} actions
              </span>
              <span style={{ fontSize: 12, color: overdue ? 'var(--red)' : 'var(--text-secondary)' }}>
                {overdue ? '⚠ Overdue · ' : 'Due: '}{formatDate(capa.targetDate)}
              </span>
            </div>

            <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
              {capa.description}
            </p>
          </div>
        </div>

        <div className="detail-grid">
          {/* Left column */}
          <div className="stack">
            {/* Metadata */}
            <div className="card">
              <div className="card-header"><h3>CAPA Details</h3></div>
              <div className="card-body detail-fields-grid">
                <div className="detail-field">
                  <div className="detail-field-label">Created By</div>
                  <div className="detail-field-value">{capa.createdBy}</div>
                </div>
                <div className="detail-field">
                  <div className="detail-field-label">Created At</div>
                  <div className="detail-field-value">{formatDateTime(capa.createdAt)}</div>
                </div>
                <div className="detail-field">
                  <div className="detail-field-label">Assigned To</div>
                  <div className="detail-field-value">{capa.assignedTo}</div>
                </div>
                <div className="detail-field">
                  <div className="detail-field-label">Last Updated</div>
                  <div className="detail-field-value">{formatDateTime(capa.updatedAt)}</div>
                </div>
                {capa.completionDate && (
                  <div className="detail-field">
                    <div className="detail-field-label">Completion Date</div>
                    <div className="detail-field-value" style={{ color: 'var(--green)' }}>{formatDate(capa.completionDate)}</div>
                  </div>
                )}
              </div>
            </div>

            {/* Root Cause Summary */}
            <div className="card">
              <div className="card-header"><h3>Root Cause Summary</h3></div>
              <div className="card-body">
                <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                  {capa.rootCauseSummary}
                </p>
              </div>
            </div>

            {/* Action Items */}
            <div className="card">
              <div className="card-header">
                <h3>Corrective Actions</h3>
                <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 12, color: 'var(--text-muted)' }}>
                  {doneActions}/{totalActions}
                </span>
              </div>
              <div className="card-body stack-sm">
                {capa.proposedActions.length === 0 ? (
                  <div className="text-muted" style={{ fontSize: 13 }}>No action items defined.</div>
                ) : (
                  capa.proposedActions.map((a) => (
                    <div className="action-item" key={a.id}>
                      <div
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: '50%',
                          background: ACTION_STATUS_COLORS[a.status],
                          flexShrink: 0,
                          marginTop: 4,
                        }}
                      />
                      <div className="action-item-main">
                        <div className="action-item-desc">{a.description}</div>
                        <div className="action-item-meta">
                          Assigned: {a.assignedTo} · Due: {formatDate(a.dueDate)}
                          {a.completedDate && ` · Completed: ${formatDate(a.completedDate)}`}
                        </div>
                      </div>
                      <div className="action-item-status">
                        <select
                          className="form-select"
                          style={{ width: 'auto', fontSize: 11, padding: '3px 6px' }}
                          value={a.status}
                          onChange={(e) =>
                            onActionStatusChange(capa.id, a.id, e.target.value as CorrectiveAction['status'])
                          }
                        >
                          {ACTION_STATUSES.map((s) => (
                            <option key={s} value={s}>{s.replace('_', ' ')}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Effectiveness Verification */}
            <div className="card">
              <div className="card-header">
                <h3>Effectiveness Verification Criteria</h3>
              </div>
              <div className="card-body">
                <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                  {capa.effectivenessVerification}
                </p>
              </div>
            </div>
          </div>

          {/* Right column */}
          <div className="stack">
            {/* Traceability */}
            <div className="card">
              <div className="card-header"><h3>Traceability Chain</h3></div>
              <div className="card-body">
                <div className="trace-chain">
                  {linkedIncident && (
                    <>
                      <div
                        className="trace-node"
                        style={{ cursor: 'pointer' }}
                        onClick={() => onNavigate('incident_detail', linkedIncident.id)}
                      >
                        <AlertTriangle size={12} style={{ color: 'var(--red)' }} />
                        <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 12 }}>
                          {linkedIncident.referenceNumber}
                        </span>
                      </div>
                      <span className="trace-arrow">→</span>
                    </>
                  )}
                  <div className="trace-node">
                    <ClipboardCheck size={12} style={{ color: 'var(--blue)' }} />
                    <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 12 }}>
                      {capa.referenceNumber}
                    </span>
                  </div>
                </div>

                {linkedIncident && (
                  <div
                    style={{ marginTop: 12, padding: '8px 12px', background: 'var(--surface-2)', borderRadius: 5, border: '1px solid var(--border)', cursor: 'pointer' }}
                    onClick={() => onNavigate('incident_detail', linkedIncident.id)}
                  >
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Linked Incident</div>
                    <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 12, color: 'var(--amber)', marginBottom: 2 }}>
                      {linkedIncident.referenceNumber}
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{linkedIncident.title}</div>
                    <div style={{ marginTop: 4 }}>
                      <span className={`badge badge-${linkedIncident.severity}`} style={{ fontSize: 10 }}>
                        {linkedIncident.severity}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
