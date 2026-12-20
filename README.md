# FieldRoute — Simulated Field Service App Navigation Design

## Overview
This deliverable defines and demonstrates the navigation architecture for a simulated field service application using only the supplied synthetic inputs (`practice-data.csv`, `data-dictionary.csv`, and `validation-template.csv`). No real client data, credentials, or production systems are used.

## Primary Route Definitions
- **Job List** — `/jobs` (supports query filters: `status`, `technician`, `service`, `slot`, `q`)
- **Job Detail** — `/jobs/:job_id` (validates `job_id` existence and inspects all 5 source fields without silently filling blanks)
- **Job Completion** — `/jobs/:job_id/complete` (guarded by record existence, required field check, and `status !== 'closed'`)

## Supporting Deliverable Views
- **Navigation Map** — `/navigation-map` (interactive route diagram, guard contracts, transition matrix, and SVG/JSON export)
- **Validation Evidence** — `/validation` (live executable checks for `T01`–`T03` plus supplemental edge cases `T04`–`T06`)
- **Documentation & Source Files** — `/report` (workflow, assumptions, decisions, limitations, raw CSV inspector)

## Original-to-Output Workflow
1. Preserved unaltered source files under `public/data/` (`practice-data.csv`, `data-dictionary.csv`, `validation-template.csv`).
2. Documented all input assumptions, screenshot clipping notes (`meaning_or_unit` column and `Consultatio` visual truncation), and route constraints before editing state.
3. Implemented hash-based client routing (`#/jobs`, `#/jobs/:job_id`, `#/jobs/:job_id/complete`) so navigation works reliably in sandboxed/static hosting.
4. Added explicit route guards: missing/empty inputs surface literal `(missing)` warnings; `closed` jobs cannot re-enter completion; unknown IDs render a `Not Found` recovery state.
5. Executed validation cases programmatically inside the `/validation` workspace and exported observed evidence to CSV.

## Key Assumptions & Limitations
- **Source truncation note**: In the supplied screenshots, `Consultatio` is visually clipped by column width and treated as `Consultation`. The `meaning_or_unit` column of `data-dictionary.csv` is also clipped; visible prefixes are preserved verbatim alongside documented completions.
- **Unpadded time values**: `9:00` is kept verbatim from the supplied input rather than silently reformatted to `09:00`.
- **Completion rule**: `open` jobs proceed directly to completion; `pending` jobs require explicit user acknowledgement; `closed` jobs are blocked from re-completion.
- **Local sandbox**: Working copy mutations persist only in browser `localStorage` and can be reset to the original 24 supplied records at any time. No backend database, authentication, or real customer PII exists.
