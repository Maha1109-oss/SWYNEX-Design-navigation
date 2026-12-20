/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ORIGINAL_PRACTICE_JOBS,
  SYNTHETIC_MISSING_INPUT_JOB,
} from './data/practiceData';
import { Layout } from './components/Layout';
import { JobsListView } from './components/JobsListView';
import { JobDetailView } from './components/JobDetailView';
import { JobCompleteView } from './components/JobCompleteView';
import { NavigationMapView } from './components/NavigationMapView';
import { ValidationView } from './components/ValidationView';
import { ReportView } from './components/ReportView';
import {
  executeValidationCase,
  runAllValidationCases,
} from './lib/routeGuards';
import { EMPTY_FILTERS, useHashRoute } from './lib/router';
import {
  JobRecord,
  ListFilters,
  TransitionEvent,
  ValidationCaseResult,
} from './types/fieldService';

const STORAGE_KEY_JOBS = 'fieldroute_working_jobs_v1';
const STORAGE_KEY_LOG = 'fieldroute_transition_log_v1';

function loadInitialJobs(): JobRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_JOBS);
    if (!raw) return ORIGINAL_PRACTICE_JOBS.map((j) => ({ ...j }));
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // Fallback cleanly to unaltered original records
  }
  return ORIGINAL_PRACTICE_JOBS.map((j) => ({ ...j }));
}

function loadInitialLog(): TransitionEvent[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LOG);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Fallback cleanly
  }
  return [];
}

export default function App() {
  const route = useHashRoute();
  const [jobs, setJobs] = useState<JobRecord[]>(loadInitialJobs);
  const [transitionLog, setTransitionLog] = useState<TransitionEvent[]>(loadInitialLog);
  const [lastFilters, setLastFilters] = useState<ListFilters>({ ...EMPTY_FILTERS });
  const [lastJobId, setLastJobId] = useState<string>('JOB-0001');
  // Execute validation suite on boot against isolated original snapshot so evidence is live & reproducible
  const [validationResults, setValidationResults] = useState<ValidationCaseResult[]>(() =>
    runAllValidationCases()
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_JOBS, JSON.stringify(jobs));
    } catch {
      // Ignore storage quota issues in restricted browsers
    }
  }, [jobs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_LOG, JSON.stringify(transitionLog));
    } catch {
      // Ignore
    }
  }, [transitionLog]);

  useEffect(() => {
    if (route.view === 'job-detail' || route.view === 'job-complete') {
      if (route.jobId) setLastJobId(route.jobId);
    }
    if (route.view === 'jobs') {
      setLastFilters(route.filters);
    }
  }, [route]);

  const hasSyntheticTestRow = useMemo(
    () => jobs.some((j) => j.job_id === SYNTHETIC_MISSING_INPUT_JOB.job_id),
    [jobs]
  );

  const hasMutations = useMemo(() => {
    if (jobs.length !== ORIGINAL_PRACTICE_JOBS.length) return true;
    return jobs.some((j, idx) => {
      const orig = ORIGINAL_PRACTICE_JOBS[idx];
      return (
        !orig ||
        j.job_id !== orig.job_id ||
        j.status !== orig.status ||
        Boolean(j.completionNote) ||
        Boolean(j.completedAt)
      );
    });
  }, [jobs]);

  const appendLog = useCallback((entry: Omit<TransitionEvent, 'id' | 'timestamp'>) => {
    setTransitionLog((prev) => [
      {
        ...entry,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: new Date().toISOString(),
      },
      ...prev.slice(0, 49),
    ]);
  }, []);

  const handleAddSyntheticMissingJob = useCallback(() => {
    setJobs((prev) => {
      if (prev.some((j) => j.job_id === SYNTHETIC_MISSING_INPUT_JOB.job_id)) return prev;
      return [{ ...SYNTHETIC_MISSING_INPUT_JOB }, ...prev];
    });
    appendLog({
      job_id: SYNTHETIC_MISSING_INPUT_JOB.job_id,
      fromStatus: '(new)',
      toStatus: 'open',
      route: '/jobs',
      outcome: 'warning',
      detail: 'Loaded synthetic missing-input record for T02 (service, slot, technician left blank).',
    });
  }, [appendLog]);

  const handleRemoveSyntheticMissingJob = useCallback(() => {
    setJobs((prev) => prev.filter((j) => j.job_id !== SYNTHETIC_MISSING_INPUT_JOB.job_id));
  }, []);

  const handleCompleteJob = useCallback(
    (jobId: string, note: string) => {
      const target = jobs.find((j) => j.job_id === jobId);
      const fromStatus = target?.status ?? '(unknown)';
      const completedAt = new Date().toISOString();

      setJobs((prev) =>
        prev.map((j) =>
          j.job_id === jobId
            ? {
                ...j,
                status: 'closed',
                completionNote: note || undefined,
                completedAt,
              }
            : j
        )
      );

      appendLog({
        job_id: jobId,
        fromStatus,
        toStatus: 'closed',
        route: `/jobs/${jobId}/complete`,
        outcome: 'completed',
        detail: note
          ? `Transitioned to closed with synthetic note: "${note}"`
          : 'Transitioned working copy status to closed.',
      });
    },
    [jobs, appendLog]
  );

  const handleRecordBlockedAttempt = useCallback(
    (jobId: string, fromStatus: string, ruleId: string, reason: string) => {
      appendLog({
        job_id: jobId || '(empty)',
        fromStatus,
        toStatus: 'blocked',
        route: `/jobs/${jobId}/complete`,
        outcome: 'blocked',
        detail: `${ruleId}: ${reason}`,
      });
    },
    [appendLog]
  );

  const handleResetData = useCallback(() => {
    setJobs(ORIGINAL_PRACTICE_JOBS.map((j) => ({ ...j })));
    setTransitionLog([]);
    setLastJobId('JOB-0001');
    try {
      localStorage.removeItem(STORAGE_KEY_JOBS);
      localStorage.removeItem(STORAGE_KEY_LOG);
    } catch {
      // Ignore
    }
  }, []);

  const handleRunAllTests = useCallback(() => {
    setValidationResults(runAllValidationCases());
  }, []);

  const handleRunSingleTest = useCallback((testId: string) => {
    const updated = executeValidationCase(testId);
    setValidationResults((prev) =>
      prev.map((item) => (item.test_id === testId ? updated : item))
    );
  }, []);

  const handleEnsureSyntheticBeforeInspect = useCallback(
    (testId: string) => {
      if (testId === 'T02') {
        handleAddSyntheticMissingJob();
      }
    },
    [handleAddSyntheticMissingJob]
  );

  const activeNavJobId =
    jobs.some((j) => j.job_id === lastJobId) ? lastJobId : 'JOB-0001';

  return (
    <Layout
      route={route}
      activeJobId={activeNavJobId}
      jobs={jobs}
      validationResults={validationResults}
      hasMutations={hasMutations}
      onResetData={handleResetData}
    >
      {route.view === 'jobs' && (
        <JobsListView
          jobs={jobs}
          filters={route.filters}
          hasSyntheticTestRow={hasSyntheticTestRow}
          onAddSyntheticMissingJob={handleAddSyntheticMissingJob}
          onRemoveSyntheticMissingJob={handleRemoveSyntheticMissingJob}
          onSaveLastFilters={setLastFilters}
        />
      )}

      {route.view === 'job-detail' && (
        <JobDetailView
          jobs={jobs}
          jobId={route.jobId}
          lastFilters={lastFilters}
        />
      )}

      {route.view === 'job-complete' && (
        <JobCompleteView
          jobs={jobs}
          jobId={route.jobId}
          lastFilters={lastFilters}
          onCompleteJob={handleCompleteJob}
          onRecordBlockedAttempt={handleRecordBlockedAttempt}
        />
      )}

      {route.view === 'navigation-map' && <NavigationMapView />}

      {route.view === 'validation' && (
        <ValidationView
          results={validationResults}
          transitionLog={transitionLog}
          onRunAll={handleRunAllTests}
          onRunSingle={handleRunSingleTest}
          onEnsureSyntheticBeforeInspect={handleEnsureSyntheticBeforeInspect}
        />
      )}

      {route.view === 'report' && (
        <ReportView jobs={jobs} validationResults={validationResults} />
      )}
    </Layout>
  );
}
