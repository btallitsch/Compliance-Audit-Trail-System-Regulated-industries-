import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import type { Incident, ActiveView, Severity, IncidentStatus } from '../../types';
import {
  formatDate,
  formatSeverity,
  formatIncidentStatus,
  formatIndustryCategory,
} from '../../utils/formatters';

interface Props {
  incidents: Incident[];
  onNavigate: (view: ActiveView, id?: string) => void;
}

export function IncidentList({ incidents, onNavigate }: Props) {
  const [search, setSearch] = useState('');
  const [filterSeverity, setFilterSeverity] = useState<Severity | ''>('');
  const [filterStatus, setFilterStatus] = useState<IncidentStatus | ''>('');

  const filtered = incidents.filter((inc) => {
    if (filterSeverity && inc.severity !== filterSeverity) return false;
    if (filterStatus && inc.status !== filterStatus) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        inc.referenceNumber.toLowerCase().includes(q) ||
        inc.title.toLowerCase().includes(q) ||
        inc.reportedBy.toLowerCase().includes(q) ||
        inc.location.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime()
  );

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-breadcrumb">QUALITY EVENTS</div>
          <h1>Incidents</h1>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-primary" onClick={() => onNavigate('incident_new')}>
            <Plus size={14} />
            Report Incident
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
                placeholder="Search incidents…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="form-select"
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value as Severity | '')}
            >
              <option value="">All Severities</option>
              <option value="critical">Critical</option>
              <option value="major">Major</option>
              <option value="minor">Minor</option>
              <option value="observation">Observation</option>
            </select>
            <select
              className="form-select"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as IncidentStatus | '')}
            >
              <option value="">All Statuses</option>
              <option value="open">Open</option>
              <option value="investigating">Investigating</option>
              <option value="root_cause_identified">Root Cause Identified</option>
              <option value="capa_assigned">CAPA Assigned</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
            <span className="text-muted" style={{ fontSize: 12, marginLeft: 'auto' }}>
              {sorted.length} of {incidents.length}
            </span>
          </div>

          <div className="table-wrap">
            {sorted.length === 0 ? (
              <div className="empty-state">
                <Search size={28} />
                <div className="empty-state-title">No incidents found</div>
                <div className="empty-state-sub">Adjust filters or report a new incident</div>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Title</th>
                    <th>Severity</th>
                    <th>Status</th>
                    <th>Category</th>
                    <th>Reported</th>
                    <th>Assigned To</th>
                    <th>CAPAs</th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((inc) => (
                    <tr key={inc.id} onClick={() => onNavigate('incident_detail', inc.id)}>
                      <td className="td-ref">{inc.referenceNumber}</td>
                      <td className="td-title">
                        <div className="td-title-text">{inc.title}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                          {inc.location}
                        </div>
                      </td>
                      <td>
                        <span className={`badge badge-${inc.severity}`}>
                          {formatSeverity(inc.severity)}
                        </span>
                      </td>
                      <td>
                        <span className={`badge badge-${inc.status}`}>
                          {formatIncidentStatus(inc.status)}
                        </span>
                      </td>
                      <td>
                        <span className={`badge badge-${inc.category}`}>
                          {formatIndustryCategory(inc.category)}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: 12, whiteSpace: 'nowrap' }}>
                        {formatDate(inc.reportedAt)}
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                        {inc.assignedTo}
                      </td>
                      <td>
                        {inc.capaIds.length > 0 ? (
                          <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 12, color: 'var(--blue)' }}>
                            {inc.capaIds.length}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
