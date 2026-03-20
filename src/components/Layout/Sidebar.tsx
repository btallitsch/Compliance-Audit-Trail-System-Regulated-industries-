import {
  LayoutDashboard,
  AlertTriangle,
  ClipboardCheck,
  ScrollText,
  Shield,
} from 'lucide-react';
import type { ActiveView } from '../../types';

interface Props {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  openIncidents: number;
  openCAPAs: number;
}

export function Sidebar({ activeView, onNavigate, openIncidents, openCAPAs }: Props) {
  const isActive = (views: ActiveView[]) => views.includes(activeView);

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-mark">◈ CATS</div>
        <div className="logo-sub">Compliance & Audit Trail System</div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label">Overview</div>

        <div
          className={`nav-item ${isActive(['dashboard']) ? 'active' : ''}`}
          onClick={() => onNavigate('dashboard')}
        >
          <LayoutDashboard size={15} />
          Dashboard
        </div>

        <div className="nav-section-label" style={{ marginTop: 8 }}>
          Quality Events
        </div>

        <div
          className={`nav-item ${isActive(['incidents', 'incident_detail', 'incident_new']) ? 'active' : ''}`}
          onClick={() => onNavigate('incidents')}
        >
          <AlertTriangle size={15} />
          Incidents
          {openIncidents > 0 && <span className="nav-badge">{openIncidents}</span>}
        </div>

        <div
          className={`nav-item ${isActive(['capas', 'capa_detail', 'capa_new']) ? 'active' : ''}`}
          onClick={() => onNavigate('capas')}
        >
          <ClipboardCheck size={15} />
          CAPA Workflows
          {openCAPAs > 0 && <span className="nav-badge">{openCAPAs}</span>}
        </div>

        <div className="nav-section-label" style={{ marginTop: 8 }}>
          Compliance
        </div>

        <div
          className={`nav-item ${isActive(['audit_trail']) ? 'active' : ''}`}
          onClick={() => onNavigate('audit_trail')}
        >
          <ScrollText size={15} />
          Audit Trail
        </div>
      </nav>

      <div className="sidebar-footer">
        <div className="flex-gap-1">
          <Shield size={12} style={{ color: 'var(--green)' }} />
          <span style={{ color: 'var(--green)', fontWeight: 600 }}>Compliant</span>
        </div>
        <div style={{ marginTop: 4, fontSize: 10 }}>
          v1.0.0 · ISO 9001 · FDA 21 CFR
        </div>
      </div>
    </aside>
  );
}
