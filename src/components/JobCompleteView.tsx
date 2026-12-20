import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ShieldAlert,
  AlertTriangle,
} from 'lucide-react';
import { JobRecord, ListFilters } from '../types/fieldService';
import { evaluateCompletionRoute } from '../lib/routeGuards';
import { buildJobsPath, navigateTo } from '../lib/router';

interface JobCompleteViewProps {
  jobs: JobRecord[];
  jobId: string;
  lastFilters: ListFilters;
  onCompleteJob: (jobId: string, note: string) => void;
  onRecordBlockedAttempt: (jobId: string, fromStatus: string, ruleId: string, reason: string) => void;
}

export const JobCompleteView: React.FC<JobCompleteViewProps> = ({
  jobs,
  jobId,
  lastFilters,
  onCompleteJob,
  onRecordBlockedAttempt,
}) => {
  const { guard, job } = evaluateCompletionRoute(jobs, jobId);
  const [ackPending, setAckPending] = useState(false);
  const [note, setNote] = useState('');
  const [justCompleted, setJustCompleted] = useState(false);
  const [completedSnapshot, setCompletedSnapshot] = useState<{
    jobId: string;
    fromStatus: string;
    timestamp: string;
  } | null>(null);

  useEffect(() => {
    setAckPending(false);
    setNote('');
    setJustCompleted(false);
    setCompletedSnapshot(null);
  }, [jobId]);

  useEffect(() => {
    if (!justCompleted && !guard.allowed) {
      onRecordBlockedAttempt(
        job?.job_id ?? jobId,
        job?.status ?? '(none)',
        guard.ruleId,
        guard.reason
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId, guard.allowed, guard.code]);

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!job || !guard.allowed) return;
    if (guard.requiresAcknowledgement && !ackPending) return;

    const timestamp = new Date().toISOString();
    setCompletedSnapshot({
      jobId: job.job_id,
      fromStatus: job.status,
      timestamp,
    });
    setJustCompleted(true);
    onCompleteJob(job.job_id, note.trim());
  };

  if (justCompleted && completedSnapshot) {
    return (
      <div className="space-y-6 max-w-2xl">
        <div className="bg-white border border-emerald-200 rounded-lg p-8 space-y-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="text-xs font-mono text-emerald-700 font-medium">
                /jobs/{completedSnapshot.jobId}/complete#confirmed
              </div>
              <h1 className="font-display text-2xl font-bold text-slate-900">
                Job marked as closed
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                Working copy record <span className="font-mono text-slate-900">{completedSnapshot.jobId}</span> transitioned from{' '}
                <span className="font-mono text-slate-900">{completedSnapshot.fromStatus}</span> to{' '}
                <span className="font-mono text-emerald-700 font-semibold">closed</span>. The unaltered source{' '}
                <span className="font-mono">practice-data.csv</span> remains untouched.
              </p>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 text-xs font-mono text-slate-500 space-y-1 tabular-nums">
            <div>timestamp: {completedSnapshot.timestamp}</div>
            <div>re-entry guard: G-02 will now block duplicate completion</div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={() => navigateTo(`/jobs/${completedSnapshot.jobId}`)}
              className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
            >
              View Updated Job Detail
            </button>
            <button
              onClick={() => navigateTo(buildJobsPath(lastFilters))}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
            >
              Return to Job List
            </button>
            <button
              onClick={() => setJustCompleted(false)}
              className="px-4 py-2 text-xs font-medium text-red-700 bg-red-50 border border-red-200 hover:bg-red-100 rounded-lg transition-colors cursor-pointer"
            >
              Test Re-Entry Guard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!guard.allowed || !job) {
    return (
      <div className="space-y-6 max-w-2xl">
        <button
          onClick={() => navigateTo(job ? `/jobs/${job.job_id}` : buildJobsPath(lastFilters))}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{job ? `Back to ${job.job_id}` : 'Back to Job List'}</span>
        </button>

        <div className="bg-white border border-red-200 rounded-lg p-8 space-y-5">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="text-xs font-mono text-red-700 font-medium">
                {guard.ruleId} · {guard.code}
              </div>
              <h1 className="font-display text-xl font-bold text-slate-900">
                {guard.title}
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                {guard.reason}
              </p>
            </div>
          </div>

          {guard.missingFields.length > 0 && (
            <div className="border-t border-slate-100 pt-4">
              <div className="text-xs font-semibold text-slate-700 mb-2">
                Empty required field(s) preserved as literal missing:
              </div>
              <div className="font-mono text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-3 py-2">
                {guard.missingFields.join(', ')}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={() => navigateTo(guard.recommendedAction.path)}
              className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
            >
              {guard.recommendedAction.label}
            </button>
            <button
              onClick={() => navigateTo('/jobs')}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
            >
              Return to Job List
            </button>
            <button
              onClick={() => navigateTo('/validation')}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
            >
              Open Validation Log
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <button
        onClick={() => navigateTo(`/jobs/${job.job_id}`)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Cancel &amp; Return to Detail</span>
      </button>

      <div>
        <div className="text-xs font-mono text-slate-500">
          /jobs/{job.job_id}/complete
        </div>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Complete {job.job_id}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Review the supplied fields below before transitioning the working copy status to{' '}
          <span className="font-mono text-slate-900">closed</span>.
        </p>
      </div>

      <form
        onSubmit={handleConfirm}
        className="bg-white border border-slate-200 rounded-lg p-6 space-y-6"
      >
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-5 border-b border-slate-200 text-xs">
          <div>
            <dt className="font-mono text-slate-500">service</dt>
            <dd className="mt-1 font-medium text-slate-900">{job.service}</dd>
          </div>
          <div>
            <dt className="font-mono text-slate-500">slot</dt>
            <dd className="mt-1 font-mono font-medium text-slate-900 tabular-nums">{job.slot}</dd>
          </div>
          <div>
            <dt className="font-mono text-slate-500">status</dt>
            <dd
              className={`mt-1 font-mono font-semibold ${
                job.status === 'pending' ? 'text-amber-700' : 'text-blue-700'
              }`}
            >
              {job.status} → closed
            </dd>
          </div>
          <div>
            <dt className="font-mono text-slate-500">technician</dt>
            <dd className="mt-1 font-mono font-medium text-slate-900">{job.technician}</dd>
          </div>
        </dl>

        {guard.requiresAcknowledgement && (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg space-y-3">
            <div className="flex items-start gap-2.5 text-xs text-amber-900">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <span className="font-semibold">Rule G-04 (pending status acknowledgement):</span>{' '}
                This record is currently <span className="font-mono">pending</span>. Per documented
                assumption A-03, confirm explicitly before closing.
              </div>
            </div>
            <label className="flex items-center gap-2.5 text-xs font-medium text-slate-900 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={ackPending}
                onChange={(e) => setAckPending(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
              />
              <span>I acknowledge {job.job_id} is pending and confirm transitioning it to closed.</span>
            </label>
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="completion-note" className="block text-xs font-medium text-slate-700">
            Optional synthetic completion note (session only — no personal info)
          </label>
          <textarea
            id="completion-note"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g., Simulated walkthrough completed."
            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
          />
          <p className="text-xs text-slate-500">
            Note is stored strictly in localStorage working state and never modifies the original 5-column CSV schema.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={guard.requiresAcknowledgement && !ackPending}
            className={`px-5 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
              guard.requiresAcknowledgement && !ackPending
                ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                : 'bg-blue-700 hover:bg-blue-800 text-white cursor-pointer'
            }`}
          >
            Confirm Completion
          </button>
          <button
            type="button"
            onClick={() => navigateTo(`/jobs/${job.job_id}`)}
            className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};
