import { useState } from 'react';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import type {
  CAPA,
  CAPAType,
  CAPAPriority,
  CorrectiveAction,
  Incident,
  ActiveView,
} from '../../types';
import { generateId } from '../../utils/storage';

interface Props {
  incidents: Incident[];
  defaultIncidentId?: string;
  onSave: (payload: Omit<CAPA, 'id' | 'referenceNumber' | 'createdAt' | 'updatedAt'>) => void;
  onNavigate: (view: ActiveView) => void;
}

function emptyAction(): CorrectiveAction {
  return {
    id: generateId('pa'),
    description: '',
    dueDate: '',
    assignedTo: '',
    status: 'pending',
  };
}

export function CAPAForm({ incidents, defaultIncidentId, onSave, onNavigate }: Props) {
  const [type, setType] = useState<CAPAType>('corrective');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<CAPAPriority>('high');
  const [incidentId, setIncidentId] = useState(defaultIncidentId ?? '');
  const [rootCauseSummary, setRootCauseSummary] = useState('');
  const [actions, setActions] = useState<CorrectiveAction[]>([emptyAction()]);
  const [effectivenessVerification, setEffectivenessVerification] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [createdBy, setCreatedBy] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [regulatoryRequirement, setRegulatoryRequirement] = useState('');

  const updateAction = (id: string, field: keyof CorrectiveAction, value: string) => {
    setActions((prev) => prev.map((a) => (a.id === id ? { ...a, [field]: value } : a)));
  };

  const addAction = () => setActions((prev) => [...prev, emptyAction()]);
  const removeAction = (id: string) =>
    setActions((prev) => prev.filter((a) => a.id !== id));

  const canSubmit =
    title.trim() &&
    description.trim() &&
    rootCauseSummary.trim() &&
    effectivenessVerification.trim() &&
    targetDate &&
    createdBy.trim() &&
    assignedTo.trim() &&
    actions.every((a) => a.description.trim() && a.dueDate && a.assignedTo.trim());

  const handleSubmit = () => {
    if (!canSubmit) return;
    onSave({
      type,
      title: title.trim(),
      description: description.trim(),
      status: 'open',
      incidentId: incidentId || undefined,
      priority,
      rootCauseSummary: rootCauseSummary.trim(),
      proposedActions: actions,
      effectivenessVerification: effectivenessVerification.trim(),
      targetDate,
      createdBy: createdBy.trim(),
      assignedTo: assignedTo.trim(),
      regulatoryRequirement: regulatoryRequirement.trim() || undefined,
    });
    onNavigate('capas');
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-breadcrumb">CAPA WORKFLOWS / NEW</div>
          <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('capas')}>
            <ArrowLeft size={13} /> Back
          </button>
          <h1>New CAPA</h1>
        </div>
      </div>

      <div className="page-body">
        <div className="card" style={{ maxWidth: 780 }}>
          <div className="card-header"><h3>CAPA Record</h3></div>
          <div className="card-body form-row">

            {/* Type + Priority */}
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">CAPA Type *</label>
                <select className="form-select" value={type} onChange={(e) => setType(e.target.value as CAPAType)}>
                  <option value="corrective">Corrective</option>
                  <option value="preventive">Preventive</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Priority *</label>
                <select className="form-select" value={priority} onChange={(e) => setPriority(e.target.value as CAPAPriority)}>
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Title *</label>
              <input className="form-input" placeholder="Concise title for this CAPA" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>

            <div className="form-group">
              <label className="form-label">Description *</label>
              <textarea className="form-textarea" rows={3} placeholder="Scope and objective of this CAPA…" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>

            {/* Link to incident */}
            <div className="form-group">
              <label className="form-label">Linked Incident (optional)</label>
              <select className="form-select" value={incidentId} onChange={(e) => setIncidentId(e.target.value)}>
                <option value="">— None —</option>
                {incidents.map((inc) => (
                  <option key={inc.id} value={inc.id}>
                    {inc.referenceNumber} — {inc.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Root Cause Summary *</label>
              <textarea className="form-textarea" rows={3} placeholder="Summarize the root cause driving this CAPA…" value={rootCauseSummary} onChange={(e) => setRootCauseSummary(e.target.value)} />
            </div>

            {/* Action items */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <div className="form-label">Action Items *</div>
                <button className="btn btn-ghost btn-sm" onClick={addAction}>
                  <Plus size={11} /> Add Action
                </button>
              </div>
              <div className="stack-sm">
                {actions.map((a, idx) => (
                  <div key={a.id} style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 6, padding: '12px 14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                        Action {idx + 1}
                      </span>
                      {actions.length > 1 && (
                        <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 2 }} onClick={() => removeAction(a.id)}>
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <input className="form-input" placeholder="Action description *" value={a.description} onChange={(e) => updateAction(a.id, 'description', e.target.value)} />
                      </div>
                      <div className="form-grid-2">
                        <div className="form-group">
                          <label className="form-label">Assigned To</label>
                          <input className="form-input" placeholder="Name / team" value={a.assignedTo} onChange={(e) => updateAction(a.id, 'assignedTo', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Due Date</label>
                          <input className="form-input" type="date" value={a.dueDate} onChange={(e) => updateAction(a.id, 'dueDate', e.target.value)} />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Effectiveness Verification Criteria *</label>
              <textarea className="form-textarea" rows={2} placeholder="Define measurable criteria to verify the CAPA was effective…" value={effectivenessVerification} onChange={(e) => setEffectivenessVerification(e.target.value)} />
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Target Completion Date *</label>
                <input className="form-input" type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Regulatory Requirement</label>
                <input className="form-input" placeholder="e.g. ISO 9001:2015 § 10.2" value={regulatoryRequirement} onChange={(e) => setRegulatoryRequirement(e.target.value)} />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Created By *</label>
                <input className="form-input" placeholder="Your name" value={createdBy} onChange={(e) => setCreatedBy(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Assigned To *</label>
                <input className="form-input" placeholder="Responsible owner" value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', paddingTop: 4 }}>
              <button className="btn btn-ghost" onClick={() => onNavigate('capas')}>Cancel</button>
              <button className="btn btn-primary" disabled={!canSubmit} onClick={handleSubmit}>
                Create CAPA
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
