# Compliance & Audit Trail System (CATS)

A production-ready React + TypeScript web application for compliance management in regulated industries — water systems, medical devices, and industrial equipment.

## Features

- **Incident Management** — report, track, and resolve quality events with full lifecycle status pipeline
- **Root Cause Analysis** — structured 5-Why methodology with category classification (Ishikawa categories)
- **CAPA Workflows** — corrective and preventive action tracking with action item progress, effectiveness verification, and regulatory requirement tagging
- **Full Traceability** — Failure → Root Cause → CAPA chain visible on every record
- **Immutable Audit Trail** — every state change is logged automatically; filterable and exportable as CSV
- **Compliance Dashboard** — KPI tiles, status-by-category overview, open incident and CAPA summaries

## Tech Stack

- React 18 + TypeScript (strict)
- Vite
- Lucide React (icons)
- localStorage persistence
- IBM Plex Sans / IBM Plex Mono (Google Fonts)

## Architecture

```
src/
├── types/           # All TypeScript interfaces and union types
├── utils/
│   ├── storage.ts   # localStorage persistence, ID generation, seed data
│   └── formatters.ts # Display formatters for all enums
├── services/
│   ├── incidentService.ts  # Pure functions: create/update incidents
│   ├── capaService.ts      # Pure functions: create/update CAPAs
│   └── auditService.ts     # Immutable audit log writer
├── hooks/
│   └── useAppState.ts      # Single state hook wiring all services
└── components/
    ├── Layout/              # Sidebar navigation
    ├── Dashboard/           # KPI overview
    ├── Incidents/           # List, detail, form, root cause modal
    ├── CAPA/                # List, detail, form
    └── AuditTrail/          # Filterable log + CSV export
```

## Getting Started

```bash
npm install
npm run dev
```

## Regulatory Compliance References

The seed data includes references to:
- **Safe Drinking Water Act** — 40 CFR Part 141 (water systems)
- **FDA 21 CFR Part 820** — Quality System Regulation (medical devices)
- **ISO 9001:2015** — Clause 8.5.6 Control of Changes
- **Surface Water Treatment Rule** (water systems)

## License

MIT
