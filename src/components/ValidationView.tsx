import React from 'react';
import {
  Play,
  Download,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Clock,
} from 'lucide-react';
import {
  TransitionEvent,
  ValidationCaseResult,
} from '../types/fieldService';
import {
  buildValidationCsv,
  downloadTextFile,
} from '../lib/routeGuards';
import { navigateTo } from '../lib/router';

interface ValidationViewProps {
  results: ValidationCaseResult[];
  transitionLog: TransitionEvent[];
  onRunAll: () => void;
  onRunSingle: (testId: string) => void;
  onEnsureSyntheticBeforeInspect: (testId: string) => void;
}

export const ValidationView: React.FC<ValidationViewProps> = ({
  results,
  transitionLog,
  onRunAll,
  onRunSingle,
  onEnsureSyntheticBeforeInspect,
}) => {
  const passedCount = results.filter((r) => r.pass_fail === 'PASS').length;
  const failedCount = results.filter((r) => r.pass_fail === 'FAIL').length;
  const pendingCount = results.filter((r) => r.pass_fail === 'NOT RUN').length;

  const handleInspect = (item: ValidationCaseResult) => {
    if (item.test_id === 'T02') {
      onEnsureSyntheticBeforeInspect('T02');
    }
    navigateTo(item.inspectPath);
  };

  const handleDownloadCsv = () => {
    downloadTextFile(
      'validation-results.csv',
      buildValidationCsv(results),
      'text/csv;charset=utf-8'
    );
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Validation Evidence
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Live verification runner aligned to <span className="font-mono text-slate-800">validation-template.csv</span>.
            Cases <span className="font-mono">T01–T03</span> are the required template checks;{' '}
            <span className="font-mono">T04–T06</span> verify supplemental route-guard edge cases.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={onRunAll}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Run All Tests</span>
          </button>
        </div>
      </div>

      {/* Unboxed Result Summary */}
      <div className="grid grid-cols-3 border-y border-slate-200 bg-white px-5 py-4 gap-4">
        <div>
          <div className="text-xs text-slate-500">Passed</div>
          <div className="mt-0.5 font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
            {passedCount}
          </div>
        </div>
        <div className="border-l border-slate-200 pl-5">
          <div className="text-xs text-slate-500">Failed</div>
          <div className="mt-0.5 font-mono text-2xl font-semibold text-red-700 tabular-nums">
            {failedCount}
          </div>
        </div>
        <div className="border-l border-slate-200 pl-5">
          <div className="text-xs text-slate-500">Not run yet</div>
          <div className="mt-0.5 font-mono text-2xl font-semibold text-slate-700 tabular-nums">
            {pendingCount}
          </div>
        </div>
      </div>

      {/* Validation Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between text-xs">
          <span className="font-display text-sm font-semibold text-slate-900">
            Test Cases (expected vs. observed)
          </span>
          <span className="text-slate-500">
            Evaluates live functions in <span className="font-mono">src/lib/routeGuards.ts</span>
          </span>
        </div>

        <div className="divide-y divide-slate-200">
          {results.map((item) => (
            <div key={item.test_id} className="p-5 space-y-3 hover:bg-slate-50/50 transition-colors">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="font-mono text-sm font-bold text-slate-900">
                    {item.test_id}
                  </span>
                  <span className="font-display text-sm font-semibold text-slate-900">
                    {item.test_case}
                  </span>
                  <span className="text-xs text-slate-500">
                    · {item.category === 'template' ? 'from validation-template.csv' : 'supplemental edge case'}
                  </span>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold">
                    {item.pass_fail === 'PASS' ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span className="text-emerald-700">PASS</span>
                      </>
                    ) : item.pass_fail === 'FAIL' ? (
                      <>
                        <XCircle className="w-4 h-4 text-red-600" />
                        <span className="text-red-700">FAIL</span>
                      </>
                    ) : (
                      <>
                        <Clock className="w-4 h-4 text-slate-400" />
                        <span className="text-slate-500">NOT RUN</span>
                      </>
                    )}
                  </span>

                  <button
                    onClick={() => onRunSingle(item.test_id)}
                    className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                  >
                    Run
                  </button>

                  <button
                    onClick={() => handleInspect(item)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-700 hover:text-blue-900 cursor-pointer whitespace-nowrap"
                  >
                    <span>Open Route</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>

              <div className="text-xs text-slate-500 font-mono">
                Input: {item.inputSnapshot}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 text-xs">
                <div>
                  <div className="font-semibold text-slate-700 mb-1">Expected</div>
                  <p className="text-slate-600 leading-relaxed">{item.expected}</p>
                </div>
                <div>
                  <div className="font-semibold text-slate-700 mb-1">Observed</div>
                  {item.observed ? (
                    <p className="font-mono text-slate-900 leading-relaxed bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 break-words">
                      {item.observed}
                    </p>
                  ) : (
                    <p className="text-slate-400 italic">Click Run to execute against live guard logic.</p>
                  )}
                </div>
              </div>

              {item.evidence && (
                <div className="text-xs text-slate-600 pt-1">
                  <span className="font-semibold text-slate-700">Evidence: </span>
                  <span className="font-mono break-words">{item.evidence}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Live Interactive Session Transition Log */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            Session Route Transition Log
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {transitionLog.length} event{transitionLog.length === 1 ? '' : 's'} recorded
          </span>
        </div>

        {transitionLog.length === 0 ? (
          <div className="px-5 py-8 text-xs text-slate-500">
            Interact with the simulated routes (complete a job or test a blocked route like{' '}
            <span className="font-mono text-slate-700">/jobs/JOB-0006/complete</span>) to record real transition evidence here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-2 px-4">Timestamp</th>
                  <th className="py-2 px-4">job_id</th>
                  <th className="py-2 px-4">Transition</th>
                  <th className="py-2 px-4">Outcome</th>
                  <th className="py-2 px-4">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {transitionLog.map((ev) => (
                  <tr key={ev.id}>
                    <td className="py-2.5 px-4 font-mono text-slate-500 tabular-nums whitespace-nowrap">
                      {ev.timestamp.replace('T', ' ').slice(0, 19)}
                    </td>
                    <td className="py-2.5 px-4 font-mono font-medium text-slate-900 whitespace-nowrap">
                      {ev.job_id}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-slate-600 whitespace-nowrap">
                      {ev.fromStatus} → {ev.toStatus}
                    </td>
                    <td className="py-2.5 px-4 font-mono font-semibold whitespace-nowrap">
                      <span
                        className={
                          ev.outcome === 'completed'
                            ? 'text-emerald-700'
                            : ev.outcome === 'blocked'
                            ? 'text-red-700'
                            : 'text-amber-700'
                        }
                      >
                        {ev.outcome}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-slate-600">{ev.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
