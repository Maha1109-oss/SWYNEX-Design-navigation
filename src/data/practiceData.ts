import {
  AssumptionItem,
  DataDictionaryEntry,
  JobRecord,
  RouteNodeSpec,
} from '../types/fieldService';

/**
 * Exact 24 synthetic practice records transcribed from supplied practice-data.csv screenshot.
 * Unpadded slot format ("9:00") is preserved verbatim without silent normalization.
 * Visually truncated "Consultatio" cell is restored to "Consultation" and documented in Assumptions.
 */
export const ORIGINAL_PRACTICE_JOBS: readonly JobRecord[] = [
  { job_id: 'JOB-0001', service: 'Installation', slot: '14:00', status: 'open', technician: 'Tech-A' },
  { job_id: 'JOB-0002', service: 'Installation', slot: '14:00', status: 'open', technician: 'Tech-B' },
  { job_id: 'JOB-0003', service: 'Installation', slot: '10:30', status: 'pending', technician: 'Tech-A' },
  { job_id: 'JOB-0004', service: 'Repair', slot: '9:00', status: 'pending', technician: 'Tech-A' },
  { job_id: 'JOB-0005', service: 'Consultation', slot: '9:00', status: 'open', technician: 'Tech-A' },
  { job_id: 'JOB-0006', service: 'Installation', slot: '14:00', status: 'closed', technician: 'Tech-A' },
  { job_id: 'JOB-0007', service: 'Installation', slot: '14:00', status: 'pending', technician: 'Tech-A' },
  { job_id: 'JOB-0008', service: 'Installation', slot: '14:00', status: 'pending', technician: 'Tech-B' },
  { job_id: 'JOB-0009', service: 'Installation', slot: '10:30', status: 'closed', technician: 'Tech-A' },
  { job_id: 'JOB-0010', service: 'Installation', slot: '14:00', status: 'open', technician: 'Tech-A' },
  { job_id: 'JOB-0011', service: 'Consultation', slot: '14:00', status: 'open', technician: 'Tech-C' },
  { job_id: 'JOB-0012', service: 'Installation', slot: '10:30', status: 'closed', technician: 'Tech-B' },
  { job_id: 'JOB-0013', service: 'Installation', slot: '14:00', status: 'open', technician: 'Tech-C' },
  { job_id: 'JOB-0014', service: 'Consultation', slot: '14:00', status: 'pending', technician: 'Tech-A' },
  { job_id: 'JOB-0015', service: 'Repair', slot: '10:30', status: 'pending', technician: 'Tech-C' },
  { job_id: 'JOB-0016', service: 'Consultation', slot: '9:00', status: 'closed', technician: 'Tech-C' },
  { job_id: 'JOB-0017', service: 'Installation', slot: '9:00', status: 'closed', technician: 'Tech-C' },
  { job_id: 'JOB-0018', service: 'Installation', slot: '14:00', status: 'open', technician: 'Tech-B' },
  { job_id: 'JOB-0019', service: 'Installation', slot: '10:30', status: 'closed', technician: 'Tech-A' },
  { job_id: 'JOB-0020', service: 'Consultation', slot: '14:00', status: 'closed', technician: 'Tech-C' },
  { job_id: 'JOB-0021', service: 'Consultation', slot: '10:30', status: 'pending', technician: 'Tech-A' },
  { job_id: 'JOB-0022', service: 'Installation', slot: '9:00', status: 'pending', technician: 'Tech-A' },
  { job_id: 'JOB-0023', service: 'Consultation', slot: '9:00', status: 'pending', technician: 'Tech-C' },
  { job_id: 'JOB-0024', service: 'Installation', slot: '14:00', status: 'open', technician: 'Tech-B' },
];

/**
 * Clearly labeled synthetic test record used solely to demonstrate validation case T02
 * (missing or empty input) without silently modifying practice-data.csv.
 */
export const SYNTHETIC_MISSING_INPUT_JOB: JobRecord = {
  job_id: 'SYN-EMPTY-01',
  service: '',
  slot: '',
  status: 'open',
  technician: '',
  isSyntheticTest: true,
};

export const ALLOWED_STATUSES = ['open', 'pending', 'closed'] as const;

export const DATA_DICTIONARY: DataDictionaryEntry[] = [
  {
    field: 'job_id',
    example: 'JOB-0001',
    visiblePrefix: 'Synthetic id',
    meaningOrUnit: 'Synthetic unique job identifier (primary route parameter :job_id)',
    formatNotes: 'Prefix JOB-NNNN for supplied rows; SYN-* reserved for clearly labeled test rows.',
    requiredForCompletion: true,
  },
  {
    field: 'service',
    example: 'Installation',
    visiblePrefix: 'Service; fict',
    meaningOrUnit: 'Fictional service type assigned to the visit',
    formatNotes: 'Observed values: Installation (15), Consultation (7), Repair (2). Never auto-filled if blank.',
    requiredForCompletion: true,
  },
  {
    field: 'slot',
    example: '14:00',
    visiblePrefix: 'Slot; fiction',
    meaningOrUnit: 'Fictional scheduled time slot (24-hour clock string, no timezone)',
    formatNotes: 'Observed values: 9:00 (6), 10:30 (6), 14:00 (12). Preserved unpadded verbatim.',
    requiredForCompletion: true,
  },
  {
    field: 'status',
    example: 'open',
    visiblePrefix: 'Status; ficti',
    meaningOrUnit: 'Fictional lifecycle status governing navigation guards',
    formatNotes: 'Allowed values: open (8), pending (9), closed (7). Only open/pending may enter completion.',
    requiredForCompletion: true,
  },
  {
    field: 'technician',
    example: 'Tech-A',
    visiblePrefix: 'Technician;',
    meaningOrUnit: 'Fictional assigned technician identifier (no PII)',
    formatNotes: 'Observed values: Tech-A (12), Tech-B (5), Tech-C (7). Never auto-assigned if blank.',
    requiredForCompletion: true,
  },
];

export const RAW_PRACTICE_CSV = [
  'job_id,service,slot,status,technician',
  ...ORIGINAL_PRACTICE_JOBS.map(
    (j) => `${j.job_id},${j.service},${j.slot},${j.status},${j.technician}`
  ),
].join('\n');

export const RAW_DICTIONARY_CSV = [
  'field,example,meaning_or_unit',
  'job_id,JOB-0001,"Synthetic identifier (visible prefix in source image: \'Synthetic id\')"',
  'service,Installation,"Service; fictional practice field (visible prefix: \'Service; fict\'; values observed: Installation, Repair, Consultation)"',
  'slot,14:00,"Slot; fictional practice field (visible prefix: \'Slot; fiction\'; 24-hour clock string, unpadded hour e.g. 9:00, 10:30, 14:00)"',
  'status,open,"Status; fictional practice field (visible prefix: \'Status; ficti\'; values observed: open, pending, closed)"',
  'technician,Tech-A,"Technician; fictional practice field (visible prefix: \'Technician;\'; anonymized IDs: Tech-A, Tech-B, Tech-C)"',
].join('\n');

export const RAW_VALIDATION_TEMPLATE_CSV = [
  'test_id,test_case,expected,observed,pass_fail,evidence',
  'T01,Normal input,,,,',
  'T02,Missing or empty input,,,,',
  'T03,Constraint violation,,,,',
].join('\n');

export const NAVIGATION_MAP_NODES: RouteNodeSpec[] = [
  {
    id: 'jobs-list',
    label: 'Job List',
    path: '/jobs',
    category: 'core',
    params: [],
    queryParams: ['status', 'technician', 'service', 'slot', 'q'],
    purpose: 'Primary landing index displaying all 24 supplied records (plus any synthetic test rows) with live multi-facet filtering and route entry actions.',
    entryGuards: ['Always accessible (root / redirects here)'],
    allowedExits: [
      { to: 'job-detail', trigger: 'Select job row / View Detail', condition: 'job_id present' },
      { to: 'job-complete', trigger: 'Complete shortcut button', condition: 'status in {open, pending}' },
      { to: 'empty-filter', trigger: 'Zero matching filter results', condition: 'filtered.length === 0' },
    ],
    emptyOrErrorState: 'Explicit empty-results view displaying active filter values and a one-click Clear Filters button.',
    liveDemoPath: '/jobs',
    svgX: 50,
    svgY: 165,
    svgW: 215,
    svgH: 108,
  },
  {
    id: 'job-detail',
    label: 'Job Detail',
    path: '/jobs/:job_id',
    category: 'core',
    params: ['job_id'],
    queryParams: ['returnTo (preserved via filter state)'],
    purpose: 'Inspects all 5 raw source fields (job_id, service, slot, status, technician), dictionary definitions, completeness check, and completion eligibility.',
    entryGuards: ['G-01: job_id param must be non-empty', 'G-01b: record must exist in working dataset'],
    allowedExits: [
      { to: 'job-complete', trigger: 'Proceed to Completion CTA', condition: 'G-02 & G-03 pass' },
      { to: 'jobs-list', trigger: 'Back to Job List', condition: 'Preserves active filters' },
      { to: 'guard-not-found', trigger: 'Invalid or empty :job_id', condition: 'record missing' },
      { to: 'guard-blocked', trigger: 'Attempt Complete on closed/incomplete job', condition: 'status === closed OR blank fields' },
    ],
    emptyOrErrorState: 'Renders explicit Missing ID or Job Not Found recovery view with link back to /jobs.',
    liveDemoPath: '/jobs/JOB-0001',
    svgX: 350,
    svgY: 165,
    svgW: 225,
    svgH: 108,
  },
  {
    id: 'job-complete',
    label: 'Job Completion',
    path: '/jobs/:job_id/complete',
    category: 'core',
    params: ['job_id'],
    queryParams: [],
    purpose: 'Guarded completion workflow that confirms field values, requires explicit acknowledgement for pending jobs, and updates working-copy status to closed.',
    entryGuards: [
      'G-01: job_id exists in dataset',
      'G-02: status !== "closed" (no double-completion)',
      'G-03: required fields non-empty (service, slot, status, technician)',
      'G-04: pending status requires explicit acknowledgement checkbox',
    ],
    allowedExits: [
      { to: 'completion-done', trigger: 'Confirm Completion', condition: 'Passes all guards' },
      { to: 'job-detail', trigger: 'Cancel & Return to Detail', condition: 'Always available' },
      { to: 'guard-blocked', trigger: 'Guard failure on direct URL entry', condition: 'G-02 or G-03 violated' },
    ],
    emptyOrErrorState: 'Never silently submits or defaults blank fields; displays rule ID, reason, and safe return action.',
    liveDemoPath: '/jobs/JOB-0001/complete',
    svgX: 660,
    svgY: 165,
    svgW: 230,
    svgH: 108,
  },
  {
    id: 'completion-done',
    label: 'Completion Confirmed',
    path: '/jobs/:job_id/complete#confirmed',
    category: 'core',
    params: ['job_id'],
    queryParams: [],
    purpose: 'Terminal confirmation state displayed immediately after transitioning a job to closed, recording an auditable transition event.',
    entryGuards: ['Triggered only after successful Confirm Completion action'],
    allowedExits: [
      { to: 'job-detail', trigger: 'View Updated Record', condition: 'Now shows closed + guard locked' },
      { to: 'jobs-list', trigger: 'Return to Job List', condition: 'Reflects updated counts' },
    ],
    emptyOrErrorState: 'Refreshing or re-entering /jobs/:job_id/complete directly afterwards correctly triggers G-02 (already closed).',
    liveDemoPath: '/jobs/JOB-0001',
    svgX: 660,
    svgY: 32,
    svgW: 230,
    svgH: 82,
  },
  {
    id: 'empty-filter',
    label: 'Empty Filter State',
    path: '/jobs?status=... (0 matches)',
    category: 'error',
    params: [],
    queryParams: ['status', 'technician', 'service', 'slot', 'q'],
    purpose: 'Handles queries or filter combinations returning zero records (e.g., Repair + Tech-B in supplied dataset).',
    entryGuards: ['filteredJobs.length === 0'],
    allowedExits: [
      { to: 'jobs-list', trigger: 'Clear All Filters', condition: 'Restores 24+ rows' },
    ],
    emptyOrErrorState: 'Displays explicit message explaining no records match the active filter combination.',
    liveDemoPath: '/jobs?service=Repair&technician=Tech-B',
    svgX: 50,
    svgY: 335,
    svgW: 215,
    svgH: 86,
  },
  {
    id: 'guard-not-found',
    label: 'Not Found / Missing ID',
    path: '/jobs/:unknown_id',
    category: 'error',
    params: ['job_id'],
    queryParams: [],
    purpose: 'Handles malformed, empty, or unknown job_id route segments (e.g. /jobs/JOB-9999) without silent redirects or blank screens.',
    entryGuards: ['G-01 violated: missing param or ID absent from dataset'],
    allowedExits: [
      { to: 'jobs-list', trigger: 'Browse Valid Jobs', condition: 'Always available' },
    ],
    emptyOrErrorState: 'Reports missing or unknown ID verbatim alongside recovery link.',
    liveDemoPath: '/jobs/JOB-9999',
    svgX: 350,
    svgY: 335,
    svgW: 225,
    svgH: 86,
  },
  {
    id: 'guard-blocked',
    label: 'Guard Blocked View',
    path: '/jobs/:job_id/complete (blocked)',
    category: 'error',
    params: ['job_id'],
    queryParams: [],
    purpose: 'Prevents completing closed jobs (G-02, e.g. JOB-0006) or records missing required source fields (G-03, e.g. SYN-EMPTY-01).',
    entryGuards: ['G-02 (status === closed) or G-03 (blank required field)'],
    allowedExits: [
      { to: 'job-detail', trigger: 'Return to Job Detail', condition: 'Inspect blocking field(s)' },
      { to: 'jobs-list', trigger: 'Back to Job List', condition: 'Always available' },
    ],
    emptyOrErrorState: 'Lists violated rule ID, exact offending field value, and never mutates data.',
    liveDemoPath: '/jobs/JOB-0006/complete',
    svgX: 660,
    svgY: 335,
    svgW: 230,
    svgH: 86,
  },
];

export const ASSUMPTIONS: AssumptionItem[] = [
  {
    id: 'A-01',
    title: 'Visual truncation in attached screenshots',
    detail: 'In practice-data.csv screenshot, "Consultation" is visually clipped as "Consultatio" by column width, and in data-dictionary.csv the right edge of meaning_or_unit is clipped.',
    impact: 'Restored "Consultation" for readability and documented the exact visible prefix of every data dictionary description so nothing is silently invented.',
  },
  {
    id: 'A-02',
    title: 'Unpadded 24-hour slot strings preserved verbatim',
    detail: 'Supplied records contain "9:00" (unpadded) alongside "10:30" and "14:00".',
    impact: 'Preserved "9:00" verbatim in data and exports rather than silently normalizing to "09:00".',
  },
  {
    id: 'A-03',
    title: 'Pending jobs may transition to closed with confirmation',
    detail: 'No external state-machine spec was supplied with practice-data.csv beyond three status labels: open, pending, and closed.',
    impact: 'Assumed open -> closed is direct, pending -> closed requires explicit user acknowledgement on /jobs/:job_id/complete, and closed -> closed is blocked by guard G-02.',
  },
  {
    id: 'A-04',
    title: 'Missing fields must never be silently filled',
    detail: 'The learning guide instructs keeping field names documented and not silently replacing missing values.',
    impact: 'Blank required fields display literally as "(missing)" and trigger guard G-03 to block completion until resolved.',
  },
  {
    id: 'A-05',
    title: 'No real customer PII or external accounts',
    detail: 'Working conditions restrict this project to synthetic/licensed inputs in a local sandbox.',
    impact: 'No names, phone numbers, addresses, signatures, or backend credentials were invented or added.',
  },
  {
    id: 'A-06',
    title: 'Hash-based routing for sandbox portability',
    detail: 'Static hosting and embedded preview iframes often lack server-side SPA catch-all rewrites.',
    impact: 'Routes use #/jobs, #/jobs/:job_id, and #/jobs/:job_id/complete while supporting browser Back/Forward and query parameter persistence.',
  },
];

export const DESIGN_DECISIONS: AssumptionItem[] = [
  {
    id: 'D-01',
    title: 'Three-stage linear primary flow',
    detail: 'Structured core routes strictly around the required workflow: /jobs -> /jobs/:job_id -> /jobs/:job_id/complete.',
    impact: 'Keeps technician navigation predictable with unambiguous back paths that preserve list filters.',
  },
  {
    id: 'D-02',
    title: 'Shared pure guard module for UI and Validation',
    detail: 'Both live route views and the Validation Runner execute the exact same pure functions in src/lib/routeGuards.ts.',
    impact: 'Eliminates hardcoded "PASS" claims — every test result reflects real observed guard behavior.',
  },
  {
    id: 'D-03',
    title: 'Separate original input from mutable working copy',
    detail: 'ORIGINAL_PRACTICE_JOBS stays read-only and downloadable alongside localStorage-backed working state.',
    impact: 'Reviewers can compare original-to-output safely and reset back to the exact 24 supplied records anytime.',
  },
  {
    id: 'D-04',
    title: 'Explicit synthetic test labeling',
    detail: 'Validation case T02 injects SYN-EMPTY-01 with an explicit "Synthetic test record" label.',
    impact: 'Clearly distinguishes supplied practice data from additional synthetic validation inputs.',
  },
];

export const LIMITATIONS: string[] = [
  'Single-user local sandbox only: working copy changes persist in browser localStorage and do not sync across devices or users.',
  'Clipped source dictionary: the full original text of the meaning_or_unit column in data-dictionary.csv was partially cut off in the supplied image.',
  'No reschedule, reassign, create-job, or reopen-closed-job routes are included, as the assignment scope defines job list, detail, and completion routes.',
  'Slot strings have no date or timezone component in practice-data.csv, so chronological sorting uses numeric hour/minute comparison for a single simulated day.',
  'No offline conflict resolution, authentication, or real field-service backend integration is implemented.',
];

export const STATUS_TRANSITION_MATRIX = [
  { from: 'open', to: 'closed', allowed: true, ruleId: 'G-02 / G-03', note: 'Direct completion permitted when all required fields are present.' },
  { from: 'pending', to: 'closed', allowed: true, ruleId: 'G-04', note: 'Completion permitted after explicit acknowledgement checkbox on /jobs/:job_id/complete.' },
  { from: 'closed', to: 'closed', allowed: false, ruleId: 'G-02', note: 'Blocked. Prevents duplicate completion; renders Guard Blocked recovery view.' },
  { from: '(missing)', to: 'closed', allowed: false, ruleId: 'G-03', note: 'Blocked. Missing required fields are never silently filled.' },
  { from: 'unknown', to: 'closed', allowed: false, ruleId: 'G-03', note: 'Blocked. Status outside documented enum {open, pending, closed}.' },
];
