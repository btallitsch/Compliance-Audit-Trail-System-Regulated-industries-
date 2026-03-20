import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { Incident, Severity, IncidentStatus, IndustryCategory, ActiveView } from '../../types';

interface Props {
  onSave: (payload: Omit<Incident, 'id' | 'referenceNumber' | 'capaIds' | 'reportedAt' | 'updatedAt'>) => void;
  onNavigate: (view: ActiveView) => void;
}

export function IncidentForm({ onSave, onNavigate }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState<Severity>('major');
  const [status] = useState<IncidentStatus>('open');
  const [category, setCategory] = useState<IndustryCategory>('industrial_equipment');
  const [location, setLocation] = useState('');
  const [reportedBy, setReportedBy] = useState('');
  const [assignedTo, setAssignedTo] = useState('');

  const canSubmit = title.trim() && description.trim() && location.trim() && reportedBy.trim() && assignedTo.trim();

  const handleSubmit = () => {
    if (!canSubmit) return;
    onSave({ title: title.trim(), description: description.trim(), severity, status, category, location: location.trim(), reportedBy: reportedBy.trim(), assignedTo: assignedTo.trim() });
    onNavigate('incidents');
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-breadcrumb">INCIDENTS / NEW</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('incidents')}>
              <ArrowLeft size={13} /> Back
            </button>
          </div>
          <h1>Report New Incident</h1>
        </div>
      </div>

      <div className="page-body">
        <div className="card" style={{ maxWidth: 720 }}>
          <div className="card-header">
            <h3>Incident Report</h3>
          </div>
          <div className="card-body form-row">
            <div className="form-group">
              <label className="form-label">Incident Title *</label>
              <input className="form-input" placeholder="Brief description of the incident" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Severity *</label>
                <select className="form-select" value={severity} onChange={(e) => setSeverity(e.target.value as Severity)}>
                  <option value="critical">Critical</option>
                  <option value="major">Major</option>
                  <option value="minor">Minor</option>
                  <option value="observation">Observation</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Industry Category *</label>
                <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value as IndustryCategory)}>
                  <option value="water_systems">Water Systems</option>
                  <option value="medical_devices">Medical Devices</option>
                  <option value="industrial_equipment">Industrial Equipment</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Location *</label>
              <input className="form-input" placeholder="Facility / building / zone where incident occurred" value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>

            <div className="form-group">
              <label className="form-label">Incident Description *</label>
              <textarea className="form-textarea" rows={5} placeholder="Provide a detailed description of the incident, including timeline, observed conditions, and immediate actions taken…" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Reported By *</label>
                <input className="form-input" placeholder="Full name / employee ID" value={reportedBy} onChange={(e) => setReportedBy(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Assigned To *</label>
                <input className="form-input" placeholder="Responsible investigator" value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', paddingTop: 4 }}>
              <button className="btn btn-ghost" onClick={() => onNavigate('incidents')}>Cancel</button>
              <button className="btn btn-primary" disabled={!canSubmit} onClick={handleSubmit}>
                Submit Incident Report
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
