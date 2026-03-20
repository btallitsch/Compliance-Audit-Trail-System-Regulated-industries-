import type { AppState, Incident, CAPA, AuditEntry } from '../types';

const STORAGE_KEY = 'compliance_audit_system_v1';

// ─── Seed Data ────────────────────────────────────────────────────────────────

const seedIncidents: Incident[] = [
  {
    id: 'inc-001',
    referenceNumber: 'INC-2024-001',
    title: 'Chlorine dosing pump failure — Zone 4 treatment facility',
    description:
      'Primary chlorine dosing pump ceased operation at 03:42. Backup pump engaged automatically but delayed 8 minutes. Water quality monitoring flagged subthreshold residual chlorine levels in distribution segments D4-D7.',
    severity: 'critical',
    status: 'capa_assigned',
    category: 'water_systems',
    location: 'Zone 4 Treatment Facility — Pump Room B',
    reportedBy: 'J. Marchetti',
    reportedAt: '2024-11-14T03:58:00Z',
    assignedTo: 'R. Okonkwo',
    rootCause: {
      id: 'rc-001',
      category: 'equipment',
      description:
        'Impeller shaft bearing failure due to accelerated wear. Bearing replacement schedule was last updated in 2021 and did not account for increased throughput post capacity upgrade.',
      fiveWhys: [
        'Why did the pump fail? — Bearing seizure caused motor overload trip.',
        'Why did the bearing seize? — Excessive wear beyond rated service life.',
        'Why was bearing beyond service life? — PM schedule not updated after 2022 capacity upgrade.',
        'Why was PM schedule not updated? — Change management process did not trigger equipment re-evaluation.',
        'Why did change management miss this? — Equipment impact assessment checklist lacked a hydraulic load section.',
      ],
      identifiedBy: 'R. Okonkwo',
      identifiedAt: '2024-11-15T10:30:00Z',
    },
    capaIds: ['capa-001', 'capa-002'],
    updatedAt: '2024-11-15T14:20:00Z',
  },
  {
    id: 'inc-002',
    referenceNumber: 'INC-2024-002',
    title: 'Sterility assurance failure — autoclave cycle abort',
    description:
      'Autoclave Unit 3 aborted sterilization cycle mid-run due to pressure sensor fault. Batch #4471 of surgical instrument trays flagged as potentially non-sterile. Quarantine procedures initiated.',
    severity: 'critical',
    status: 'investigating',
    category: 'medical_devices',
    location: 'Central Sterile Services — Autoclave Bay',
    reportedBy: 'Dr. F. Adeyemi',
    reportedAt: '2024-11-18T07:12:00Z',
    assignedTo: 'C. Beaumont',
    capaIds: [],
    updatedAt: '2024-11-18T09:45:00Z',
  },
  {
    id: 'inc-003',
    referenceNumber: 'INC-2024-003',
    title: 'Conveyor belt misalignment — production line 7',
    description:
      'Conveyor belt on PL-7 drifted 14mm laterally over 2-hour period. Emergency stop triggered by proximity sensor. No product damage or personnel injury. Investigation into tensioner bracket integrity underway.',
    severity: 'major',
    status: 'root_cause_identified',
    category: 'industrial_equipment',
    location: 'Manufacturing Floor — Production Line 7',
    reportedBy: 'T. Vásquez',
    reportedAt: '2024-11-20T14:35:00Z',
    assignedTo: 'M. Johansson',
    rootCause: {
      id: 'rc-003',
      category: 'equipment',
      description:
        'Tensioner bracket fastener torque below spec. Vibration-induced loosening over ~200 operating hours.',
      fiveWhys: [
        'Why did the belt misalign? — Tensioner lost holding force.',
        'Why did tensioner lose force? — Bracket fasteners backed out.',
        'Why did fasteners back out? — Not torqued to specification at last maintenance.',
        'Why were they under-torqued? — Technician used worn torque wrench with inaccurate calibration.',
        'Why was the wrench uncalibrated? — Calibration due date passed; calibration tracking spreadsheet not reviewed.',
      ],
      identifiedBy: 'M. Johansson',
      identifiedAt: '2024-11-21T11:00:00Z',
    },
    capaIds: ['capa-003'],
    updatedAt: '2024-11-21T11:30:00Z',
  },
  {
    id: 'inc-004',
    referenceNumber: 'INC-2024-004',
    title: 'Turbidity spike — post-filter outlet exceeds threshold',
    description:
      'Turbidity at post-filter outlet measured 1.8 NTU against 0.5 NTU regulatory limit. Automatic divert valve activated rerouting to holding pond. Duration: 22 minutes before filter backwash resolved condition.',
    severity: 'major',
    status: 'resolved',
    category: 'water_systems',
    location: 'Filtration Building — Filter Block C',
    reportedBy: 'A. Ndlovu',
    reportedAt: '2024-11-10T06:20:00Z',
    assignedTo: 'J. Marchetti',
    capaIds: ['capa-004'],
    updatedAt: '2024-11-12T16:00:00Z',
  },
  {
    id: 'inc-005',
    referenceNumber: 'INC-2024-005',
    title: 'Torque wrench calibration nonconformance',
    description:
      'Quarterly calibration audit identified 3 of 12 torque wrenches in maintenance workshop with readings outside ±4% tolerance. Affected tools quarantined. Impact assessment of work performed with tools initiated.',
    severity: 'minor',
    status: 'open',
    category: 'industrial_equipment',
    location: 'Maintenance Workshop — Tool Crib',
    reportedBy: 'Q. Hoffmann',
    reportedAt: '2024-11-22T09:00:00Z',
    assignedTo: 'T. Vásquez',
    capaIds: [],
    updatedAt: '2024-11-22T09:00:00Z',
  },
];

const seedCAPAs: CAPA[] = [
  {
    id: 'capa-001',
    referenceNumber: 'CAPA-2024-001',
    type: 'corrective',
    title: 'Emergency bearing replacement & pump inspection program',
    description:
      'Immediate replacement of all pump bearings in Zone 4 facility. Comprehensive inspection of all dosing pumps across Zones 1–6.',
    status: 'in_progress',
    incidentId: 'inc-001',
    priority: 'critical',
    rootCauseSummary:
      'Bearing failure due to inadequate PM schedule following capacity upgrade.',
    proposedActions: [
      {
        id: 'pa-001',
        description: 'Replace all bearings in Zone 4 Pump Room B immediately.',
        dueDate: '2024-11-17',
        assignedTo: 'R. Okonkwo',
        status: 'completed',
        completedDate: '2024-11-16',
      },
      {
        id: 'pa-002',
        description: 'Inspect all dosing pump bearings Zones 1–6, replace any at >70% rated life.',
        dueDate: '2024-11-30',
        assignedTo: 'R. Okonkwo',
        status: 'in_progress',
      },
      {
        id: 'pa-003',
        description: 'Review and update PM intervals for all pumps post-2022 capacity data.',
        dueDate: '2024-12-15',
        assignedTo: 'J. Marchetti',
        status: 'pending',
      },
    ],
    effectivenessVerification:
      'Zero unplanned pump failures for 90 days post-completion. PM schedule audit by QA.',
    targetDate: '2024-12-15',
    createdBy: 'R. Okonkwo',
    createdAt: '2024-11-15T15:00:00Z',
    assignedTo: 'R. Okonkwo',
    updatedAt: '2024-11-20T10:00:00Z',
    regulatoryRequirement: 'Safe Drinking Water Act — 40 CFR Part 141',
  },
  {
    id: 'capa-002',
    referenceNumber: 'CAPA-2024-002',
    type: 'preventive',
    title: 'Change management process update — hydraulic load impact assessment',
    description:
      'Revise change management SOP to include mandatory equipment re-evaluation trigger when operational throughput changes by >10%.',
    status: 'open',
    incidentId: 'inc-001',
    priority: 'high',
    rootCauseSummary:
      'Change management checklist lacked hydraulic load impact section.',
    proposedActions: [
      {
        id: 'pa-004',
        description: 'Draft revised SOP-CM-004 with hydraulic load impact checklist section.',
        dueDate: '2024-12-01',
        assignedTo: 'J. Marchetti',
        status: 'in_progress',
      },
      {
        id: 'pa-005',
        description: 'Training session for all maintenance leads on updated CM procedure.',
        dueDate: '2024-12-20',
        assignedTo: 'HR Training Dept',
        status: 'pending',
      },
    ],
    effectivenessVerification:
      'Audit of next 5 change management submissions to verify checklist compliance.',
    targetDate: '2024-12-31',
    createdBy: 'R. Okonkwo',
    createdAt: '2024-11-15T15:30:00Z',
    assignedTo: 'J. Marchetti',
    updatedAt: '2024-11-18T09:00:00Z',
    regulatoryRequirement: 'ISO 9001:2015 — Clause 8.5.6 Control of Changes',
  },
  {
    id: 'capa-003',
    referenceNumber: 'CAPA-2024-003',
    type: 'corrective',
    title: 'Torque wrench calibration system overhaul',
    description:
      'Replace manual calibration tracking with digital calibration management system. Implement hard-stop quarantine workflow for overdue instruments.',
    status: 'open',
    incidentId: 'inc-003',
    priority: 'high',
    rootCauseSummary:
      'Calibration tracking spreadsheet not reviewed; overdue wrench used in maintenance.',
    proposedActions: [
      {
        id: 'pa-006',
        description: 'Procure and deploy digital calibration management software (CMMS integration).',
        dueDate: '2024-12-10',
        assignedTo: 'Q. Hoffmann',
        status: 'pending',
      },
      {
        id: 'pa-007',
        description: 'Label all calibrated tools with QR code linking to calibration record.',
        dueDate: '2024-12-05',
        assignedTo: 'T. Vásquez',
        status: 'pending',
      },
    ],
    effectivenessVerification:
      'Zero overdue calibrated tools at next quarterly audit.',
    targetDate: '2024-12-31',
    createdBy: 'M. Johansson',
    createdAt: '2024-11-21T13:00:00Z',
    assignedTo: 'Q. Hoffmann',
    updatedAt: '2024-11-21T13:00:00Z',
  },
  {
    id: 'capa-004',
    referenceNumber: 'CAPA-2024-004',
    type: 'corrective',
    title: 'Filter backwash frequency optimization',
    description:
      'Increase automated backwash frequency during high-turbidity raw water events. Install upstream turbidity sensor to trigger predictive backwash.',
    status: 'verified',
    incidentId: 'inc-004',
    priority: 'medium',
    rootCauseSummary:
      'Standard backwash frequency insufficient during seasonal high-turbidity period.',
    proposedActions: [
      {
        id: 'pa-008',
        description: 'Install upstream turbidity sensor on raw water inlet.',
        dueDate: '2024-11-25',
        assignedTo: 'A. Ndlovu',
        status: 'completed',
        completedDate: '2024-11-22',
      },
      {
        id: 'pa-009',
        description: 'Program SCADA trigger: backwash initiate when upstream turbidity >3 NTU.',
        dueDate: '2024-11-28',
        assignedTo: 'SCADA Engineering',
        status: 'completed',
        completedDate: '2024-11-25',
      },
    ],
    effectivenessVerification:
      'Post-filter turbidity stays <0.5 NTU for 30 days across seasonal peak. Verified 2024-11-28.',
    targetDate: '2024-11-28',
    completionDate: '2024-11-28',
    createdBy: 'A. Ndlovu',
    createdAt: '2024-11-10T14:00:00Z',
    assignedTo: 'A. Ndlovu',
    updatedAt: '2024-11-28T09:00:00Z',
    regulatoryRequirement: 'Safe Drinking Water Act — Surface Water Treatment Rule',
  },
];

const seedAuditTrail: AuditEntry[] = [
  {
    id: 'aud-001',
    timestamp: '2024-11-10T06:20:00Z',
    action: 'created',
    entityType: 'incident',
    entityId: 'inc-004',
    entityRef: 'INC-2024-004',
    performedBy: 'A. Ndlovu',
    details: 'Incident created: Turbidity spike at Filter Block C',
  },
  {
    id: 'aud-002',
    timestamp: '2024-11-10T14:00:00Z',
    action: 'created',
    entityType: 'capa',
    entityId: 'capa-004',
    entityRef: 'CAPA-2024-004',
    performedBy: 'A. Ndlovu',
    details: 'CAPA created and linked to INC-2024-004',
  },
  {
    id: 'aud-003',
    timestamp: '2024-11-12T16:00:00Z',
    action: 'status_changed',
    entityType: 'incident',
    entityId: 'inc-004',
    entityRef: 'INC-2024-004',
    performedBy: 'J. Marchetti',
    details: 'Incident status updated',
    previousValue: 'investigating',
    newValue: 'resolved',
  },
  {
    id: 'aud-004',
    timestamp: '2024-11-14T03:58:00Z',
    action: 'created',
    entityType: 'incident',
    entityId: 'inc-001',
    entityRef: 'INC-2024-001',
    performedBy: 'J. Marchetti',
    details: 'Critical incident created: Chlorine dosing pump failure Zone 4',
  },
  {
    id: 'aud-005',
    timestamp: '2024-11-15T10:30:00Z',
    action: 'updated',
    entityType: 'incident',
    entityId: 'inc-001',
    entityRef: 'INC-2024-001',
    performedBy: 'R. Okonkwo',
    details: 'Root cause analysis completed and attached to incident',
  },
  {
    id: 'aud-006',
    timestamp: '2024-11-15T14:20:00Z',
    action: 'status_changed',
    entityType: 'incident',
    entityId: 'inc-001',
    entityRef: 'INC-2024-001',
    performedBy: 'R. Okonkwo',
    details: 'Incident status updated following CAPA assignment',
    previousValue: 'root_cause_identified',
    newValue: 'capa_assigned',
  },
  {
    id: 'aud-007',
    timestamp: '2024-11-15T15:00:00Z',
    action: 'created',
    entityType: 'capa',
    entityId: 'capa-001',
    entityRef: 'CAPA-2024-001',
    performedBy: 'R. Okonkwo',
    details: 'Corrective CAPA created and linked to INC-2024-001',
  },
  {
    id: 'aud-008',
    timestamp: '2024-11-15T15:30:00Z',
    action: 'created',
    entityType: 'capa',
    entityId: 'capa-002',
    entityRef: 'CAPA-2024-002',
    performedBy: 'R. Okonkwo',
    details: 'Preventive CAPA created and linked to INC-2024-001',
  },
  {
    id: 'aud-009',
    timestamp: '2024-11-18T07:12:00Z',
    action: 'created',
    entityType: 'incident',
    entityId: 'inc-002',
    entityRef: 'INC-2024-002',
    performedBy: 'Dr. F. Adeyemi',
    details: 'Critical incident created: Sterility assurance failure — autoclave abort',
  },
  {
    id: 'aud-010',
    timestamp: '2024-11-20T14:35:00Z',
    action: 'created',
    entityType: 'incident',
    entityId: 'inc-003',
    entityRef: 'INC-2024-003',
    performedBy: 'T. Vásquez',
    details: 'Major incident created: Conveyor belt misalignment PL-7',
  },
  {
    id: 'aud-011',
    timestamp: '2024-11-21T11:00:00Z',
    action: 'updated',
    entityType: 'incident',
    entityId: 'inc-003',
    entityRef: 'INC-2024-003',
    performedBy: 'M. Johansson',
    details: 'Root cause analysis completed for INC-2024-003',
  },
  {
    id: 'aud-012',
    timestamp: '2024-11-21T13:00:00Z',
    action: 'created',
    entityType: 'capa',
    entityId: 'capa-003',
    entityRef: 'CAPA-2024-003',
    performedBy: 'M. Johansson',
    details: 'Corrective CAPA created for calibration system overhaul',
  },
  {
    id: 'aud-013',
    timestamp: '2024-11-22T09:00:00Z',
    action: 'created',
    entityType: 'incident',
    entityId: 'inc-005',
    entityRef: 'INC-2024-005',
    performedBy: 'Q. Hoffmann',
    details: 'Minor incident created: Torque wrench calibration nonconformance',
  },
  {
    id: 'aud-014',
    timestamp: '2024-11-25T08:00:00Z',
    action: 'verified',
    entityType: 'capa',
    entityId: 'capa-004',
    entityRef: 'CAPA-2024-004',
    performedBy: 'A. Ndlovu',
    details: 'CAPA effectiveness verification passed. Post-filter turbidity maintained <0.5 NTU.',
    previousValue: 'pending_verification',
    newValue: 'verified',
  },
  {
    id: 'aud-015',
    timestamp: '2024-11-28T09:00:00Z',
    action: 'status_changed',
    entityType: 'capa',
    entityId: 'capa-004',
    entityRef: 'CAPA-2024-004',
    performedBy: 'A. Ndlovu',
    details: 'CAPA status updated to verified after successful effectiveness check',
    previousValue: 'in_progress',
    newValue: 'verified',
  },
];

// ─── Storage API ──────────────────────────────────────────────────────────────

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as AppState;
    }
  } catch {
    // ignore
  }
  const initial: AppState = {
    incidents: seedIncidents,
    capas: seedCAPAs,
    auditTrail: seedAuditTrail,
  };
  saveState(initial);
  return initial;
}

export function saveState(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function generateRef(prefix: string, existingRefs: string[]): string {
  const year = new Date().getFullYear();
  const nums = existingRefs
    .filter((r) => r.startsWith(`${prefix}-${year}`))
    .map((r) => parseInt(r.split('-').pop() ?? '0', 10));
  const next = nums.length > 0 ? Math.max(...nums) + 1 : 1;
  return `${prefix}-${year}-${String(next).padStart(3, '0')}`;
}
