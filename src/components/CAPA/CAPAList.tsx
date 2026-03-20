import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import type { CAPA, ActiveView, CAPAStatus, CAPAType, CAPAPriority } from '../../types';
import {
  formatDate,
  formatCAPAStatus,
  formatCAPAType,
  formatPriority,
} from '../../utils/formatters';

interface Props {
  capas: CAPA[];
  onNavigate: (view: ActiveView, id?: string) => void;
}

export function CAPAList({ capas, onNavigate }: Props) {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<CAPAStatus | ''>('');
  const [filterType, setFilterType] = useState<CAPAType | ''>('');
  const [filterPriority, setFilterPriority] = useState<CAPAPriority | ''>('');

  const filtered = capas.filter((c) => {
    if (filterStatus && c.status !== filterStatus) return false;
    if (filterType && c.type !== filterType) return false;
    if (filterPriority && c.priority !== filterPriority) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        c.referenceNumber.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.assignedTo.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-breadcrumb">QUALITY EVENTS</div>
          <h1>CAPA Workflows</h1>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-primary" onClick={() => onNavigate('capa_new')}>
            <Plus size={14} />
            New CAPA
          </button>
        </div>
      </div>

      <div className="page-body">
        <div className="card">
          <div className="filter-bar">
            <div className="filter-search" style={{ position: 'relative' }}>
              <Search size={13} style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                className="form-input"
                style={{ paddingLeft: 28 }}
                placeholder="Search CAPAs…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select className="form-select" value={filterType} onChange={(e) => setFilterType(e.target.value as CAPAType | '')}>
              <option value="">All Types</option>
              <option value="corrective">Corrective</option>
              <option value="preventive">Preventive</option>
            </select>
            <select className="form-select" value={filterPriority} onChange={(e) => setFilterPriority(e.target.value as CAPAPriority | '')}>
              <option value="">All Priorities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <select className="form-select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as CAPAStatus | '')}>
              <option value="">All Statuses</option>
              <option value="draft">Draft</option>
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="pending_verification">Pending Verification</option>
              <option value="verified">Verified</option>
              <option value="closed">Closed</option>
            </select>
            <span className="text-muted" style={{ fontSize: 12, marginLeft: 'auto' }}>
              {sorted.length} of {capas.length}
            </span>
          </div>

          <div className="table-wrap">
            {sorted.length === 0 ? (
              <div className="empty-state">
                <Search size={28} />
                <div className="empty-state-title">No CAPAs found</div>
                <div className="empty-state-sub">Adjust filters or create a new CAPA</div>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Title</th>
                    <th>Type</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Progress</th>
                    <th>Target Date</th>
                    <th>Assigned To</th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((c) => {
                    const total = c.proposedActions.length;
                    const done = c.proposedActions.filter(
                      (a) => a.status === 'completed' || a.status === 'verified'
                    ).length;
                    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                    const overdue = new Date(c.targetDate) < new Date() && !['verified', 'closed'].includes(c.status);
                    return (
                      <tr key={c.id} onClick={() => onNavigate('capa_detail', c.id)}>
                        <td className="td-ref">{c.referenceNumber}</td>
                        <td className="td-title">
                          <div className="td-title-text">{c.title}</div>
                          {c.regulatoryRequirement && (
                            <div style={{ fontSize: 10, color: 'var(--amber)', marginTop: 2 }}>
                              ⚖ {c.regulatoryRequirement}
                            </div>
                          )}
                        </td>
                        <td>
                          <span className={`badge badge-${c.type}`}>{formatCAPAType(c.type)}</span>
                        </td>
                        <td>
                          <span className={`badge badge-priority-${c.priority}`}>{formatPriority(c.priority)}</span>
                        </td>
                        <td>
                          <span className={`badge badge-${c.status}`}>{formatCAPAStatus(c.status)}</span>
                        </td>
                        <td style={{ minWidth: 120 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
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
                              {done}/{total}
                            </span>
                          </div>
                        </td>
                        <td style={{ fontSize: 12, whiteSpace: 'nowrap' }}>
                          <span style={{ color: overdue ? 'var(--red)' : 'var(--text-secondary)' }}>
                            {overdue && '⚠ '}{formatDate(c.targetDate)}
                          </span>
                        </td>
                        <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{c.assignedTo}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
