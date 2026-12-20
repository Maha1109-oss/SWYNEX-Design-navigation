import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { JobRecord, ListFilters } from '../types/fieldService';
import { DATA_DICTIONARY } from '../data/practiceData';
import {
  evaluateCompletionRoute,
  evaluateDetailRoute,
  filterJobs,
} from '../lib/routeGuards';
import { buildJobsPath, navigateTo } from '../lib/router';

interface JobDetailViewProps {
  jobs: JobRecord[];
  jobId: string;
  lastFilters: ListFilters;
}

export const JobDetailView: React.FC<JobDetailViewProps> = ({
  jobs,
  jobId,
  lastFilters,
}) => {
  const detailEval = evaluateDetailRoute(jobs, jobId);
  const completionEval = evaluateCompletionRoute(jobs, jobId);
  const backPath = buildJobsPath(lastFilters);

  // Previous / Next stepping within current filtered job list
  const orderedList = filterJobs(jobs, lastFilters);
  const currentIndex = detailEval.job
    ? orderedList.findIndex((item) => item.job_id === detailEval.job?.job_id)
    : -1;
  const prevJob = currentIndex > 0 ? orderedList[currentIndex - 1] : undefined;
  const nextJob =
    currentIndex >= 0 && currentIndex < orderedList.length - 1
      ? orderedList[currentIndex + 1]
      : undefined;

  if (!detailEval.job) {
    return (
      <div className="space-y-6">
        <button
          onClick={() => navigateTo(backPath)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Job List</span>
        </button>

        <div className="bg-white border border-red-200 rounded-lg p-8 max-w-2xl space-y-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="text-xs font-mono text-red-700 font-medium">
                {detailEval.guard.ruleId} · {detailEval.guard.code}
              </div>
              <h1 className="font-display text-xl font-bold text-slate-900">
                {detailEval.guard.title}
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                {detailEval.guard.reason}
              </p>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 text-xs text-slate-500 font-mono">
            Requested route: /jobs/{jobId || ''}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={() => navigateTo(detailEval.guard.recommendedAction.path)}
              className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
            >
              {detailEval.guard.recommendedAction.label}
            </button>
            <button
              onClick={() => navigateTo('/navigation-map')}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
            >
              Inspect Route Map
            </button>
          </div>
        </div>
      </div>
    );
  }

  const job = detailEval.job;
  const cGuard = completionEval.guard;

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={() => navigateTo(backPath)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Job List</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            disabled={!prevJob}
            onClick={() => prevJob && navigateTo(`/jobs/${prevJob.job_id}`)}
            className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
              prevJob
                ? 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer'
                : 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
            }`}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Prev</span>
          </button>
          <button
            disabled={!nextJob}
            onClick={() => nextJob && navigateTo(`/jobs/${nextJob.job_id}`)}
            className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
              nextJob
                ? 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer'
                : 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
            }`}
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Record Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-slate-500">
            /jobs/{job.job_id}
            {job.isSyntheticTest && ' · Synthetic test record (not from practice-data.csv)'}
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            {job.job_id}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {job.service || '(missing service)'} · {job.slot || '(missing slot)'} ·{' '}
            {job.technician || '(missing technician)'}
          </p>
        </div>

        <button
          onClick={() => navigateTo(`/jobs/${job.job_id}/complete`)}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            cGuard.allowed
              ? 'bg-blue-700 hover:bg-blue-800 text-white'
              : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <span>{cGuard.allowed ? 'Proceed to Completion' : 'Preview Blocked Route'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Two-Column Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Source Fields Table */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-slate-900">
              Source Record Fields
            </h2>
            <span className="text-xs text-slate-500">
              5 fields · Exact CSV names preserved
            </span>
          </div>
          <dl className="divide-y divide-slate-100">
            {DATA_DICTIONARY.map((entry) => {
              const rawVal = job[entry.field];
              const isMissing = !rawVal || String(rawVal).trim() === '';
              return (
                <div
                  key={entry.field}
                  className="px-5 py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-baseline"
                >
                  <dt className="sm:col-span-3 font-mono text-xs font-semibold text-slate-700">
                    {entry.field}
                  </dt>
                  <dd className="sm:col-span-4 font-mono text-sm">
                    {isMissing ? (
                      <span className="text-amber-700 font-medium">(missing)</span>
                    ) : entry.field === 'status' ? (
                      <span
                        className={
                          rawVal === 'open'
                            ? 'text-blue-700 font-semibold'
                            : rawVal === 'pending'
                            ? 'text-amber-700 font-semibold'
                            : rawVal === 'closed'
                            ? 'text-emerald-700 font-semibold'
                            : 'text-red-700 font-semibold'
                        }
                      >
                        {rawVal}
                      </span>
                    ) : (
                      <span className="text-slate-900">{rawVal}</span>
                    )}
                  </dd>
                  <dd className="sm:col-span-5 text-xs text-slate-500 leading-relaxed">
                    {entry.meaningOrUnit}
                  </dd>
                </div>
              );
            })}
          </dl>

          {(job.completionNote || job.completedAt) && (
            <div className="px-5 py-4 border-t border-slate-200 bg-slate-50 space-y-1">
              <div className="text-xs font-semibold text-slate-700">
                Session Completion Metadata (working copy only)
              </div>
              {job.completedAt && (
                <div className="text-xs font-mono text-slate-600 tabular-nums">
                  completed_at: {job.completedAt}
                </div>
              )}
              {job.completionNote && (
                <div className="text-xs text-slate-600">
                  note: {job.completionNote}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Route Guard Evaluation Panel */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            Completion Route Guard
          </h2>
          <div className="flex items-start gap-2.5">
            {cGuard.allowed && !cGuard.requiresAcknowledgement ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            ) : cGuard.requiresAcknowledgement ? (
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            ) : (
              <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <div className="text-xs font-mono text-slate-500">
                {cGuard.ruleId} · {cGuard.code}
              </div>
              <div className="text-sm font-semibold text-slate-900">
                {cGuard.title}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {cGuard.reason}
              </p>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-2 text-xs text-slate-600">
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Target route</span>
              <span className="font-mono text-slate-900 truncate">
                /jobs/{job.job_id}/complete
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Allowed transition</span>
              <span className="font-mono font-medium text-slate-900">
                {cGuard.allowed ? 'true' : 'false'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Ack required</span>
              <span className="font-mono font-medium text-slate-900">
                {cGuard.requiresAcknowledgement ? 'true' : 'false'}
              </span>
            </div>
          </div>

          <button
            onClick={() => navigateTo('/navigation-map')}
            className="w-full py-2 px-3 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            View on Navigation Map
          </button>
        </div>
      </div>
    </div>
  );
};
