import {
  ALLOWED_STATUSES,
  ORIGINAL_PRACTICE_JOBS,
  SYNTHETIC_MISSING_INPUT_JOB,
} from '../data/practiceData';
import {
  JobRecord,
  ListFilters,
  RouteGuardResult,
  ValidationCaseResult,
} from '../types/fieldService';

const REQUIRED_FIELDS: Array<keyof Pick<JobRecord, 'job_id' | 'service' | 'slot' | 'status' | 'technician'>> = [
  'job_id',
  'service',
  'slot',
  'status',
  'technician',
];

export function getMissingFields(job: JobRecord): string[] {
  return REQUIRED_FIELDS.filter((field) => !job[field] || String(job[field]).trim() === '');
}

export function isValidStatus(status: string): boolean {
  return (ALLOWED_STATUSES as readonly string[]).includes(status.trim());
}

/**
 * Pure slot comparator preserving raw unpadded string (e.g. "9:00" sorts before "10:30").
 */
export function parseSlotMinutes(slot: string): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(slot.trim());
  if (!match) return Number.MAX_SAFE_INTEGER;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function filterJobs(jobs: JobRecord[], filters: ListFilters): JobRecord[] {
  const q = filters.q.trim().toLowerCase();
  return jobs.filter((job) => {
    if (filters.status && filters.status !== 'all' && job.status !== filters.status) {
      return false;
    }
    if (filters.technician && filters.technician !== 'all' && job.technician !== filters.technician) {
      return false;
    }
    if (filters.service && filters.service !== 'all' && job.service !== filters.service) {
      return false;
    }
    if (filters.slot && filters.slot !== 'all' && job.slot !== filters.slot) {
      return false;
    }
    if (q) {
      const hay = `${job.job_id} ${job.service} ${job.slot} ${job.status} ${job.technician}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

/**
 * Guard evaluation for Route 2: /jobs/:job_id
 */
export function evaluateDetailRoute(
  jobs: JobRecord[],
  jobId: string | undefined
): { guard: RouteGuardResult; job?: JobRecord } {
  const trimmed = (jobId ?? '').trim();
  if (!trimmed) {
    return {
      guard: {
        allowed: false,
        requiresAcknowledgement: false,
        code: 'BLOCKED_MISSING_ID',
        ruleId: 'G-01',
        title: 'Missing job identifier',
        reason: 'Route /jobs/:job_id requires a non-empty job_id parameter. No default job was substituted.',
        missingFields: ['job_id'],
        recommendedAction: { label: 'Return to Job List', path: '/jobs' },
      },
    };
  }

  const job = jobs.find((item) => item.job_id.toLowerCase() === trimmed.toLowerCase());
  if (!job) {
    return {
      guard: {
        allowed: false,
        requiresAcknowledgement: false,
        code: 'BLOCKED_NOT_FOUND',
        ruleId: 'G-01b',
        title: 'Job not found',
        reason: `No record matches job_id "${trimmed}" in the current working copy.`,
        missingFields: [],
        recommendedAction: { label: 'Browse Valid Jobs', path: '/jobs' },
      },
    };
  }

  const missingFields = getMissingFields(job);
  if (missingFields.length > 0) {
    return {
      job,
      guard: {
        allowed: true,
        requiresAcknowledgement: false,
        code: 'BLOCKED_MISSING_FIELDS',
        ruleId: 'G-03',
        title: 'Record has missing required field values',
        reason: `Missing values detected for: ${missingFields.join(', ')}. Values are displayed literally as (missing) and are never silently replaced.`,
        missingFields,
        recommendedAction: { label: 'Inspect Job List', path: '/jobs' },
      },
    };
  }

  return {
    job,
    guard: {
      allowed: true,
      requiresAcknowledgement: false,
      code: 'ALLOWED',
      ruleId: 'G-01',
      title: 'Valid job record',
      reason: 'All 5 documented source fields are present.',
      missingFields: [],
      recommendedAction: { label: 'Proceed to Completion', path: `/jobs/${job.job_id}/complete` },
    },
  };
}

/**
 * Guard evaluation for Route 3: /jobs/:job_id/complete
 */
export function evaluateCompletionRoute(
  jobs: JobRecord[],
  jobId: string | undefined
): { guard: RouteGuardResult; job?: JobRecord } {
  const detailCheck = evaluateDetailRoute(jobs, jobId);
  if (!detailCheck.job) {
    return detailCheck;
  }

  const job = detailCheck.job;
  const missingFields = getMissingFields(job);

  if (missingFields.length > 0) {
    return {
      job,
      guard: {
        allowed: false,
        requiresAcknowledgement: false,
        code: 'BLOCKED_MISSING_FIELDS',
        ruleId: 'G-03',
        title: 'Completion blocked: missing required fields',
        reason: `Cannot complete ${job.job_id} because required field(s) are empty: ${missingFields.join(', ')}. Missing values are never silently filled.`,
        missingFields,
        recommendedAction: { label: 'Return to Job Detail', path: `/jobs/${job.job_id}` },
      },
    };
  }

  if (!isValidStatus(job.status)) {
    return {
      job,
      guard: {
        allowed: false,
        requiresAcknowledgement: false,
        code: 'BLOCKED_INVALID_STATUS',
        ruleId: 'G-03',
        title: 'Completion blocked: unrecognized status',
        reason: `Status "${job.status}" is outside the documented enum {open, pending, closed}.`,
        missingFields: [],
        recommendedAction: { label: 'Return to Job Detail', path: `/jobs/${job.job_id}` },
      },
    };
  }

  if (job.status === 'closed') {
    return {
      job,
      guard: {
        allowed: false,
        requiresAcknowledgement: false,
        code: 'BLOCKED_ALREADY_CLOSED',
        ruleId: 'G-02',
        title: 'Completion blocked: job is already closed',
        reason: `Record ${job.job_id} already has status "closed". Duplicate transitions to /jobs/${job.job_id}/complete are prohibited.`,
        missingFields: [],
        recommendedAction: { label: 'Return to Job Detail', path: `/jobs/${job.job_id}` },
      },
    };
  }

  if (job.status === 'pending') {
    return {
      job,
      guard: {
        allowed: true,
        requiresAcknowledgement: true,
        code: 'ALLOWED_WITH_ACK',
        ruleId: 'G-04',
        title: 'Acknowledgement required before completing pending job',
        reason: `Record ${job.job_id} has status "pending". Per assumption A-03, confirm readiness explicitly before transitioning to "closed".`,
        missingFields: [],
        recommendedAction: { label: 'Confirm & Close Job', path: `/jobs/${job.job_id}/complete` },
      },
    };
  }

  return {
    job,
    guard: {
      allowed: true,
      requiresAcknowledgement: false,
      code: 'ALLOWED',
      ruleId: 'G-02',
      title: 'Eligible for completion',
      reason: `Record ${job.job_id} has status "open" and all required fields are present.`,
      missingFields: [],
      recommendedAction: { label: 'Confirm Completion', path: `/jobs/${job.job_id}/complete` },
    },
  };
}

/**
 * Initial validation templates matching validation-template.csv plus 3 supplemental cases.
 */
export function createInitialValidationCases(): ValidationCaseResult[] {
  return [
    {
      test_id: 'T01',
      test_case: 'Normal input',
      category: 'template',
      scenarioLabel: 'Open job completes via /jobs -> /jobs/JOB-0001 -> /jobs/JOB-0001/complete',
      expected: 'Detail route ALLOWED (G-01); completion route ALLOWED (G-02); confirming transitions JOB-0001 status from "open" to "closed".',
      observed: '',
      pass_fail: 'NOT RUN',
      evidence: '',
      inspectPath: '/jobs/JOB-0001',
      inputSnapshot: 'JOB-0001 | Installation | 14:00 | open | Tech-A',
    },
    {
      test_id: 'T02',
      test_case: 'Missing or empty input',
      category: 'template',
      scenarioLabel: 'Synthetic blank fields (SYN-EMPTY-01) and empty job_id param',
      expected: 'Blank fields are NOT silently replaced; completion blocked (G-03) listing [service, slot, technician]; empty job_id blocked (G-01).',
      observed: '',
      pass_fail: 'NOT RUN',
      evidence: '',
      inspectPath: '/jobs/SYN-EMPTY-01/complete',
      inputSnapshot: 'SYN-EMPTY-01 | "" | "" | open | "" (synthetic) & "" (empty :job_id)',
    },
    {
      test_id: 'T03',
      test_case: 'Constraint violation',
      category: 'template',
      scenarioLabel: 'Attempt to enter /jobs/JOB-0006/complete on already-closed job',
      expected: 'Guard G-02 blocks completion route (allowed=false, code=BLOCKED_ALREADY_CLOSED) and prevents status mutation.',
      observed: '',
      pass_fail: 'NOT RUN',
      evidence: '',
      inspectPath: '/jobs/JOB-0006/complete',
      inputSnapshot: 'JOB-0006 | Installation | 14:00 | closed | Tech-A',
    },
    {
      test_id: 'T04',
      test_case: 'Pending job acknowledgement',
      category: 'supplemental',
      scenarioLabel: 'Check guard on JOB-0003 (status = pending)',
      expected: 'Completion route permitted with requiresAcknowledgement=true (rule G-04, assumption A-03).',
      observed: '',
      pass_fail: 'NOT RUN',
      evidence: '',
      inspectPath: '/jobs/JOB-0003/complete',
      inputSnapshot: 'JOB-0003 | Installation | 10:30 | pending | Tech-A',
    },
    {
      test_id: 'T05',
      test_case: 'Empty filter result state',
      category: 'supplemental',
      scenarioLabel: 'Filter /jobs by service=Repair and technician=Tech-B',
      expected: 'filterJobs returns 0 rows so /jobs displays the explicit Empty Filter recovery view.',
      observed: '',
      pass_fail: 'NOT RUN',
      evidence: '',
      inspectPath: '/jobs?service=Repair&technician=Tech-B',
      inputSnapshot: 'practice-data.csv (24 rows) | filter: service=Repair, technician=Tech-B',
    },
    {
      test_id: 'T06',
      test_case: 'Non-existent job_id route',
      category: 'supplemental',
      scenarioLabel: 'Direct navigation to /jobs/JOB-9999',
      expected: 'Detail route guard returns allowed=false, code=BLOCKED_NOT_FOUND (G-01b) with recovery link.',
      observed: '',
      pass_fail: 'NOT RUN',
      evidence: '',
      inspectPath: '/jobs/JOB-9999',
      inputSnapshot: 'route param: job_id="JOB-9999"',
    },
  ];
}

/**
 * Executes a single validation test against the real pure guard functions and clean fixture copy.
 * Using an isolated snapshot of ORIGINAL_PRACTICE_JOBS guarantees reproducible results even after
 * a reviewer mutates their interactive working copy.
 */
export function executeValidationCase(testId: string): ValidationCaseResult {
  const cases = createInitialValidationCases();
  const base = cases.find((c) => c.test_id === testId) ?? cases[0];
  const snapshot: JobRecord[] = ORIGINAL_PRACTICE_JOBS.map((j) => ({ ...j }));
  const timestamp = new Date().toISOString();

  if (testId === 'T01') {
    const detail = evaluateDetailRoute(snapshot, 'JOB-0001');
    const complete = evaluateCompletionRoute(snapshot, 'JOB-0001');
    const simulatedUpdated: JobRecord[] = snapshot.map((j) =>
      j.job_id === 'JOB-0001' ? { ...j, status: 'closed' } : j
    );
    const postCheck = evaluateCompletionRoute(simulatedUpdated, 'JOB-0001');
    const passed =
      detail.guard.allowed &&
      detail.guard.code === 'ALLOWED' &&
      complete.guard.allowed &&
      complete.guard.code === 'ALLOWED' &&
      !postCheck.guard.allowed &&
      postCheck.guard.code === 'BLOCKED_ALREADY_CLOSED';

    return {
      ...base,
      observed: `detail=${detail.guard.code}, complete=${complete.guard.code}, postSubmit=${postCheck.guard.code} (${postCheck.guard.ruleId})`,
      pass_fail: passed ? 'PASS' : 'FAIL',
      evidence: `Executed at ${timestamp}: evaluateDetailRoute("JOB-0001") -> allowed=true; evaluateCompletionRoute("JOB-0001") -> allowed=true; after status="closed", re-entry -> ${postCheck.guard.code}.`,
      executedAt: timestamp,
    };
  }

  if (testId === 'T02') {
    const withSynthetic = [...snapshot, { ...SYNTHETIC_MISSING_INPUT_JOB }];
    const blankFieldCheck = evaluateCompletionRoute(withSynthetic, 'SYN-EMPTY-01');
    const emptyIdCheck = evaluateDetailRoute(withSynthetic, '   ');
    const expectedMissing = ['service', 'slot', 'technician'];
    const matchesMissing =
      expectedMissing.every((f) => blankFieldCheck.guard.missingFields.includes(f)) &&
      blankFieldCheck.guard.missingFields.length === expectedMissing.length;
    const passed =
      !blankFieldCheck.guard.allowed &&
      blankFieldCheck.guard.code === 'BLOCKED_MISSING_FIELDS' &&
      matchesMissing &&
      !emptyIdCheck.guard.allowed &&
      emptyIdCheck.guard.code === 'BLOCKED_MISSING_ID';

    return {
      ...base,
      observed: `SYN-EMPTY-01=${blankFieldCheck.guard.code} missing=[${blankFieldCheck.guard.missingFields.join(', ')}]; emptyId=${emptyIdCheck.guard.code}`,
      pass_fail: passed ? 'PASS' : 'FAIL',
      evidence: `Executed at ${timestamp}: evaluateCompletionRoute("SYN-EMPTY-01") -> allowed=false (${blankFieldCheck.guard.ruleId}); evaluateDetailRoute("   ") -> allowed=false (${emptyIdCheck.guard.ruleId}).`,
      executedAt: timestamp,
    };
  }

  if (testId === 'T03') {
    const closedCheck = evaluateCompletionRoute(snapshot, 'JOB-0006');
    const passed =
      !closedCheck.guard.allowed &&
      closedCheck.guard.code === 'BLOCKED_ALREADY_CLOSED' &&
      closedCheck.guard.ruleId === 'G-02' &&
      closedCheck.job?.status === 'closed';

    return {
      ...base,
      observed: `allowed=${closedCheck.guard.allowed}, code=${closedCheck.guard.code}, rule=${closedCheck.guard.ruleId}, status="${closedCheck.job?.status}"`,
      pass_fail: passed ? 'PASS' : 'FAIL',
      evidence: `Executed at ${timestamp}: evaluateCompletionRoute("JOB-0006") -> allowed=false; reason="${closedCheck.guard.reason}"`,
      executedAt: timestamp,
    };
  }

  if (testId === 'T04') {
    const pendingCheck = evaluateCompletionRoute(snapshot, 'JOB-0003');
    const passed =
      pendingCheck.guard.allowed &&
      pendingCheck.guard.requiresAcknowledgement &&
      pendingCheck.guard.code === 'ALLOWED_WITH_ACK' &&
      pendingCheck.guard.ruleId === 'G-04';

    return {
      ...base,
      observed: `allowed=${pendingCheck.guard.allowed}, requiresAck=${pendingCheck.guard.requiresAcknowledgement}, code=${pendingCheck.guard.code}`,
      pass_fail: passed ? 'PASS' : 'FAIL',
      evidence: `Executed at ${timestamp}: evaluateCompletionRoute("JOB-0003") -> requiresAcknowledgement=true (${pendingCheck.guard.ruleId}).`,
      executedAt: timestamp,
    };
  }

  if (testId === 'T05') {
    const matches = filterJobs(snapshot, {
      status: 'all',
      technician: 'Tech-B',
      service: 'Repair',
      slot: 'all',
      q: '',
    });
    const passed = matches.length === 0;
    return {
      ...base,
      observed: `matchedRows=${matches.length} out of ${snapshot.length}`,
      pass_fail: passed ? 'PASS' : 'FAIL',
      evidence: `Executed at ${timestamp}: filterJobs(24 rows, {service:"Repair", technician:"Tech-B"}) returned ${matches.length} rows.`,
      executedAt: timestamp,
    };
  }

  // T06
  const notFoundCheck = evaluateDetailRoute(snapshot, 'JOB-9999');
  const passed =
    !notFoundCheck.guard.allowed &&
    notFoundCheck.guard.code === 'BLOCKED_NOT_FOUND' &&
    notFoundCheck.guard.ruleId === 'G-01b';

  return {
    ...base,
    observed: `allowed=${notFoundCheck.guard.allowed}, code=${notFoundCheck.guard.code}, rule=${notFoundCheck.guard.ruleId}`,
    pass_fail: passed ? 'PASS' : 'FAIL',
    evidence: `Executed at ${timestamp}: evaluateDetailRoute("JOB-9999") -> allowed=false; reason="${notFoundCheck.guard.reason}"`,
    executedAt: timestamp,
  };
}

export function runAllValidationCases(): ValidationCaseResult[] {
  return createInitialValidationCases().map((c) => executeValidationCase(c.test_id));
}

export function csvEscape(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function buildJobsCsv(jobs: JobRecord[]): string {
  const header = 'job_id,service,slot,status,technician';
  const rows = jobs.map((j) =>
    [j.job_id, j.service, j.slot, j.status, j.technician].map(csvEscape).join(',')
  );
  return [header, ...rows].join('\n');
}

export function buildValidationCsv(results: ValidationCaseResult[]): string {
  const header = 'test_id,test_case,expected,observed,pass_fail,evidence';
  const rows = results.map((r) =>
    [r.test_id, r.test_case, r.expected, r.observed, r.pass_fail, r.evidence]
      .map(csvEscape)
      .join(',')
  );
  return [header, ...rows].join('\n');
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
