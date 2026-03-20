import { useState } from 'react';
import { ScrollText, Search, Download } from 'lucide-react';
import type { AuditEntry, AuditAction, EntityType } from '../../types';
import { formatDateTime, formatAuditAction } from '../../utils/formatters';

interface Props {
  entries: AuditEntry[];
}

const ACTION_COLORS: Record<AuditAction, string> = {
  created:        'var(--green)',
  updated:        'var(--blue)',
  status_changed: 'var(--amber)',
  assigned:       'var(--blue)',
  closed:         'var(--text-muted)',
  linked:         'var(--purple)',
  deleted:        'var(--red)',
  verified:       'var(--green)',
};

const ACTION_BG: Record<AuditAction, string> = {
  created:        'var(--green-dim)',
  updated:        'var(--blue-dim)',
  status_changed: 'var(--amber-dim)',
  assigned:       'var(--blue-dim)',
  closed:         'rgba(122,146,168,0.08)',
  linked:         'var(--purple-dim)',
  deleted:        'var(--red-dim)',
  verified:       'var(--green-dim)',
};

function exportCSV(entries: AuditEntry[]) {
  const headers = ['Timestamp', 'Action', 'Entity Type', 'Reference', 'Performed By', 'Details', 'Previous Value', 'New Value'];
  const rows = entries.map((e) => [
    e.timestamp,
    e.action,
    e.entityType,
    e.entityRef,
    e.performedBy,
    `"${e.details.replace(/"/g, '""')}"`,
    e.previousValue ?? '',
    e.newValue ?? '',
  ]);
  const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `audit-trail-${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function AuditTrail({ entries }: Props) {
  const [search, setSearch] = useState('');
  const [filterAction, setFilterAction] = useState<AuditAction | ''>('');
  const [filterEntity, setFilterEntity] = useState<EntityType | ''>('');

  const filtered = entries.filter((e) => {
    if (filterAction && e.action !== filterAction) return false;
    if (filterEntity && e.entityType !== filterEntity) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        e.entityRef.toLowerCase().includes(q) ||
        e.performedBy.toLowerCase().includes(q) ||
        e.details.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-breadcrumb">COMPLIANCE</div>
          <h1>Audit Trail</h1>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-ghost" onClick={() => exportCSV(sorted)}>
            <Download size={14} />
            Export CSV
          </button>
        </div>
      </div>

      <div className="page-body">
        {/* Info banner */}
        <div
          style={{
            background: 'var(--amber-dim)',
            border: '1px solid rgba(240,160,48,0.25)',
            borderRadius: 6,
            padding: '10px 16px',
            marginBottom: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontSize: 13,
            color: 'var(--amber)',
          }}
        >
          <ScrollText size={14} />
          <span>
            Immutable audit log — all system events are recorded automatically. Entries cannot be
            edited or deleted. Export for regulatory submissions.
          </span>
        </div>

        <div className="card">
          <div className="filter-bar">
            <div className="filter-search" style={{ position: 'relative' }}>
              <Search size={13} style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                className="form-input"
                style={{ paddingLeft: 28 }}
                placeholder="Search entries…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select className="form-select" value={filterAction} onChange={(e) => setFilterAction(e.target.value as AuditAction | '')}>
              <option value="">All Actions</option>
              <option value="created">Created</option>
              <option value="updated">Updated</option>
              <option value="status_changed">Status Changed</option>
              <option value="linked">Linked</option>
              <option value="verified">Verified</option>
              <option value="closed">Closed</option>
            </select>
            <select className="form-select" value={filterEntity} onChange={(e) => setFilterEntity(e.target.value as EntityType | '')}>
              <option value="">All Entities</option>
              <option value="incident">Incidents</option>
              <option value="capa">CAPAs</option>
              <option value="root_cause">Root Causes</option>
            </select>
            <span className="text-muted" style={{ fontSize: 12, marginLeft: 'auto' }}>
              {sorted.length} entries
            </span>
          </div>

          <div style={{ padding: '4px 24px 20px' }}>
            {sorted.length === 0 ? (
              <div className="empty-state">
                <ScrollText size={28} />
                <div className="empty-state-title">No audit entries found</div>
              </div>
            ) : (
              sorted.map((entry, idx) => (
                <div className="audit-entry" key={entry.id}>
                  <div className="audit-dot-col">
                    <div
                      className="audit-dot"
                      style={{ background: ACTION_COLORS[entry.action] }}
                    />
                    {idx < sorted.length - 1 && <div className="audit-line" />}
                  </div>
                  <div className="audit-body">
                    <div className="audit-meta">
                      <span className="audit-ref">{entry.entityRef}</span>
                      <span
                        className="audit-action"
                        style={{
                          color: ACTION_COLORS[entry.action],
                          background: ACTION_BG[entry.action],
                          padding: '1px 6px',
                          borderRadius: 3,
                          fontSize: 10,
                        }}
                      >
                        {formatAuditAction(entry.action)}
                      </span>
                      <span
                        style={{
                          fontSize: 10,
                          color: 'var(--text-muted)',
                          background: 'var(--surface-2)',
                          border: '1px solid var(--border)',
                          borderRadius: 3,
                          padding: '1px 6px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.06em',
                        }}
                      >
                        {entry.entityType}
                      </span>
                      <span className="audit-time">{formatDateTime(entry.timestamp)}</span>
                    </div>
                    <div className="audit-details">{entry.details}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                      By: {entry.performedBy}
                    </div>
                    {(entry.previousValue || entry.newValue) && (
                      <div className="audit-diff">
                        {entry.previousValue && (
                          <span className="audit-diff-from">
                            {entry.previousValue}
                          </span>
                        )}
                        {entry.previousValue && entry.newValue && (
                          <span style={{ color: 'var(--text-muted)' }}>→</span>
                        )}
                        {entry.newValue && (
                          <span className="audit-diff-to">{entry.newValue}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
