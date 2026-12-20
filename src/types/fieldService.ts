export type JobStatus = 'open' | 'pending' | 'closed' | '';

export interface JobRecord {
  job_id: string;
  service: string;
  slot: string;
  status: string;
  technician: string;
  /** True only for clearly labeled synthetic records added during validation testing */
  isSyntheticTest?: boolean;
  /** Optional synthetic session-only note captured on completion; never alters original CSV */
  completionNote?: string;
  completedAt?: string;
}

export interface DataDictionaryEntry {
  field: keyof Pick<JobRecord, 'job_id' | 'service' | 'slot' | 'status' | 'technician'>;
  example: string;
  visiblePrefix: string;
  meaningOrUnit: string;
  formatNotes: string;
  requiredForCompletion: boolean;
}

export interface ListFilters {
  status: string;
  technician: string;
  service: string;
  slot: string;
  q: string;
}

export type GuardCode =
  | 'ALLOWED'
  | 'ALLOWED_WITH_ACK'
  | 'BLOCKED_MISSING_ID'
  | 'BLOCKED_NOT_FOUND'
  | 'BLOCKED_MISSING_FIELDS'
  | 'BLOCKED_INVALID_STATUS'
  | 'BLOCKED_ALREADY_CLOSED';

export interface RouteGuardResult {
  allowed: boolean;
  requiresAcknowledgement: boolean;
  code: GuardCode;
  ruleId: string;
  title: string;
  reason: string;
  missingFields: string[];
  recommendedAction: {
    label: string;
    path: string;
  };
}

export interface RouteNodeSpec {
  id: string;
  label: string;
  path: string;
  category: 'core' | 'error' | 'deliverable';
  params: string[];
  queryParams: string[];
  purpose: string;
  entryGuards: string[];
  allowedExits: { to: string; trigger: string; condition?: string }[];
  emptyOrErrorState: string;
  liveDemoPath: string;
  svgX: number;
  svgY: number;
  svgW: number;
  svgH: number;
}

export interface TransitionEvent {
  id: string;
  timestamp: string;
  job_id: string;
  fromStatus: string;
  toStatus: string;
  route: string;
  outcome: 'completed' | 'blocked' | 'not_found' | 'warning';
  detail: string;
}

export interface ValidationCaseResult {
  test_id: string;
  test_case: string;
  category: 'template' | 'supplemental';
  scenarioLabel: string;
  expected: string;
  observed: string;
  pass_fail: 'PASS' | 'FAIL' | 'NOT RUN';
  evidence: string;
  executedAt?: string;
  inspectPath: string;
  inputSnapshot: string;
}

export interface AssumptionItem {
  id: string;
  title: string;
  detail: string;
  impact: string;
}
