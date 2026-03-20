import { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import type { Incident, RootCause, RootCauseCategory } from '../../types';

interface Props {
  incident: Incident;
  onSave: (rc: Omit<RootCause, 'id' | 'identifiedAt'>) => void;
  onClose: () => void;
}

const CATEGORIES: RootCauseCategory[] = [
  'human_error',
  'process',
  'equipment',
  'material',
  'environment',
  'measurement',
];

const CATEGORY_LABELS: Record<RootCauseCategory, string> = {
  human_error: 'Human Error',
  process: 'Process',
  equipment: 'Equipment',
  material: 'Material',
  environment: 'Environment',
  measurement: 'Measurement',
};

export function RootCauseModal({ incident, onSave, onClose }: Props) {
  const [category, setCategory] = useState<RootCauseCategory>('equipment');
  const [description, setDescription] = useState('');
  const [identifiedBy, setIdentifiedBy] = useState('');
  const [whys, setWhys] = useState<string[]>(['', '', '', '', '']);

  const updateWhy = (i: number, val: string) => {
    const next = [...whys];
    next[i] = val;
    setWhys(next);
  };

  const addWhy = () => setWhys([...whys, '']);
  const removeWhy = (i: number) => setWhys(whys.filter((_, idx) => idx !== i));

  const handleSave = () => {
    if (!description.trim() || !identifiedBy.trim()) return;
    onSave({
      category,
      description: description.trim(),
      fiveWhys: whys.map((w) => w.trim()).filter(Boolean),
      identifiedBy: identifiedBy.trim(),
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <div>
            <div style={{ fontSize: 11, fontFamily: 'IBM Plex Mono, monospace', color: 'var(--amber)', marginBottom: 3 }}>
              {incident.referenceNumber}
            </div>
            <h3>Root Cause Analysis</h3>
          </div>
          <button className="btn-close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body form-row">
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Root Cause Category</label>
              <select
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as RootCauseCategory)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Identified By</label>
              <input
                className="form-input"
                placeholder="Name / role"
                value={identifiedBy}
                onChange={(e) => setIdentifiedBy(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Root Cause Description</label>
            <textarea
              className="form-textarea"
              placeholder="Describe the fundamental root cause…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <div className="form-label">5-Why Analysis</div>
              <button className="btn btn-ghost btn-sm" onClick={addWhy}>
                <Plus size={11} /> Add Why
              </button>
            </div>
            <div className="five-whys">
              {whys.map((w, i) => (
                <div key={i} className="why-item">
                  <span className="why-num">W{i + 1}</span>
                  <input
                    className="form-input"
                    style={{ background: 'transparent', border: 'none', padding: '2px 0', flex: 1, outline: 'none', color: 'var(--text-primary)' }}
                    placeholder={`Why #${i + 1}…`}
                    value={w}
                    onChange={(e) => updateWhy(i, e.target.value)}
                  />
                  {whys.length > 1 && (
                    <button
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 2 }}
                      onClick={() => removeWhy(i)}
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary"
            onClick={handleSave}
            disabled={!description.trim() || !identifiedBy.trim()}
          >
            Save Root Cause
          </button>
        </div>
      </div>
    </div>
  );
}
