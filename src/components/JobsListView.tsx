import React, { useMemo, useState } from 'react';
import {
  Search,
  ArrowRight,
  AlertTriangle,
  Plus,
  X,
  RotateCcw,
} from 'lucide-react';
import { JobRecord, ListFilters } from '../types/fieldService';
import {
  filterJobs,
  getMissingFields,
  parseSlotMinutes,
} from '../lib/routeGuards';
import { buildJobsPath, EMPTY_FILTERS, navigateTo } from '../lib/router';

interface JobsListViewProps {
  jobs: JobRecord[];
  filters: ListFilters;
  hasSyntheticTestRow: boolean;
  onAddSyntheticMissingJob: () => void;
  onRemoveSyntheticMissingJob: () => void;
  onSaveLastFilters: (filters: ListFilters) => void;
}

const STATUS_TABS = [
  { key: 'all', label: 'All' },
  { key: 'open', label: 'Open' },
  { key: 'pending', label: 'Pending' },
  { key: 'closed', label: 'Closed' },
];

export const JobsListView: React.FC<JobsListViewProps> = ({
  jobs,
  filters,
  hasSyntheticTestRow,
  onAddSyntheticMissingJob,
  onRemoveSyntheticMissingJob,
  onSaveLastFilters,
}) => {
  const [sortBy, setSortBy] = useState<'id' | 'slot'>('id');

  const updateFilters = (patch: Partial<ListFilters>) => {
    const next = { ...filters, ...patch };
    onSaveLastFilters(next);
    navigateTo(buildJobsPath(next));
  };

  const resetFilters = () => {
    onSaveLastFilters({ ...EMPTY_FILTERS });
    navigateTo('/jobs');
  };

  const counts = useMemo(() => {
    const open = jobs.filter((j) => j.status === 'open').length;
    const pending = jobs.filter((j) => j.status === 'pending').length;
    const closed = jobs.filter((j) => j.status === 'closed').length;
    const incomplete = jobs.filter((j) => getMissingFields(j).length > 0).length;
    return { total: jobs.length, open, pending, closed, incomplete };
  }, [jobs]);

  const serviceOptions = useMemo(
    () => Array.from(new Set(jobs.map((j) => j.service).filter(Boolean))).sort(),
    [jobs]
  );
  const technicianOptions = useMemo(
    () => Array.from(new Set(jobs.map((j) => j.technician).filter(Boolean))).sort(),
    [jobs]
  );
  const slotOptions = useMemo(
    () =>
      Array.from(new Set(jobs.map((j) => j.slot).filter(Boolean))).sort(
        (a, b) => parseSlotMinutes(a) - parseSlotMinutes(b)
      ),
    [jobs]
  );

  const filtered = useMemo(() => {
    const list = filterJobs(jobs, filters);
    if (sortBy === 'slot') {
      return [...list].sort(
        (a, b) => parseSlotMinutes(a.slot) - parseSlotMinutes(b.slot) || a.job_id.localeCompare(b.job_id)
      );
    }
    return list;
  }, [jobs, filters, sortBy]);

  const hasActiveFilters =
    filters.status !== 'all' ||
    filters.technician !== 'all' ||
    filters.service !== 'all' ||
    filters.slot !== 'all' ||
    filters.q.trim() !== '';

  const renderStatusText = (status: string) => {
    if (!status) {
      return <span className="text-amber-700 font-medium">(missing)</span>;
    }
    if (status === 'open') {
      return <span className="text-blue-700 font-medium">open</span>;
    }
    if (status === 'pending') {
      return <span className="text-amber-700 font-medium">pending</span>;
    }
    if (status === 'closed') {
      return <span className="text-emerald-700 font-medium">closed</span>;
    }
    return <span className="text-red-700 font-medium">{status} (invalid)</span>;
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Job List
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Primary index route <span className="font-mono text-slate-800">/jobs</span> displaying
            the 24 supplied records from <span className="font-mono text-slate-800">practice-data.csv</span>.
            Select any row to open <span className="font-mono text-slate-800">/jobs/:job_id</span>.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {hasSyntheticTestRow ? (
            <button
              onClick={onRemoveSyntheticMissingJob}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Remove SYN-EMPTY-01</span>
            </button>
          ) : (
            <button
              onClick={onAddSyntheticMissingJob}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Load Missing-Input Case</span>
            </button>
          )}
        </div>
      </div>

      {/* Unboxed Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 border-y border-slate-200 bg-white px-5 py-4 gap-4">
        <div>
          <div className="text-xs text-slate-500">Total records</div>
          <div className="mt-0.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {counts.total}
          </div>
        </div>
        <div className="sm:border-l sm:border-slate-200 sm:pl-5">
          <div className="text-xs text-slate-500">Open (direct complete)</div>
          <div className="mt-0.5 font-mono text-2xl font-semibold text-blue-700 tabular-nums">
            {counts.open}
          </div>
        </div>
        <div className="sm:border-l sm:border-slate-200 sm:pl-5">
          <div className="text-xs text-slate-500">Pending (ack required)</div>
          <div className="mt-0.5 font-mono text-2xl font-semibold text-amber-700 tabular-nums">
            {counts.pending}
          </div>
        </div>
        <div className="sm:border-l sm:border-slate-200 sm:pl-5">
          <div className="text-xs text-slate-500">Closed (guard locked)</div>
          <div className="mt-0.5 font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
            {counts.closed}
          </div>
        </div>
      </div>

      {counts.incomplete > 0 && (
        <div className="flex items-start gap-3 px-4 py-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <span className="font-semibold">{counts.incomplete} synthetic test record loaded with blank fields.</span>{' '}
            Missing values are never silently replaced; they display literally as <span className="font-mono">(missing)</span> and are blocked from completion by guard <span className="font-mono">G-03</span>.
          </div>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Interactive Segmented Status Control */}
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            {STATUS_TABS.map((tab) => {
              const active = filters.status === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => updateFilters({ status: tab.key })}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative flex-1 md:max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filters.q}
              onChange={(e) => updateFilters({ q: e.target.value })}
              placeholder="Search job_id, service, tech..."
              aria-label="Search jobs"
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-colors"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <label className="flex items-center gap-2 text-xs text-slate-600">
            <span>Service</span>
            <select
              value={filters.service}
              onChange={(e) => updateFilters({ service: e.target.value })}
              className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="all">All</option>
              {serviceOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 text-xs text-slate-600">
            <span>Technician</span>
            <select
              value={filters.technician}
              onChange={(e) => updateFilters({ technician: e.target.value })}
              className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="all">All</option>
              {technicianOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 text-xs text-slate-600">
            <span>Slot</span>
            <select
              value={filters.slot}
              onChange={(e) => updateFilters({ slot: e.target.value })}
              className="px-2.5 py-1.5 text-xs font-mono bg-white border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="all">All</option>
              {slotOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 text-xs text-slate-600">
            <span>Sort</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'id' | 'slot')}
              className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="id">job_id (original order)</option>
              <option value="slot">slot (chronological)</option>
            </select>
          </label>

          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="ml-auto flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Data Table / Empty Filter State */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {filtered.length === 0 ? (
          <div className="px-6 py-16 text-center space-y-3">
            <h2 className="font-display text-base font-semibold text-slate-900">
              No matching jobs found
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Current query returned 0 records from the working dataset. This demonstrates the explicit empty-filter state for <span className="font-mono text-slate-800">/jobs</span>.
            </p>
            <div className="pt-2">
              <button
                onClick={resetFilters}
                className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
              >
                Clear All Filters
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 font-mono">
                  <th className="py-2.5 px-4">job_id</th>
                  <th className="py-2.5 px-4">service</th>
                  <th className="py-2.5 px-4 text-right">slot</th>
                  <th className="py-2.5 px-4">status</th>
                  <th className="py-2.5 px-4">technician</th>
                  <th className="py-2.5 px-4 text-right">Route</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((job) => {
                  const missing = getMissingFields(job);
                  const canComplete = job.status !== 'closed' && missing.length === 0;
                  return (
                    <tr
                      key={job.job_id}
                      onClick={() => navigateTo(`/jobs/${job.job_id}`)}
                      className="h-11 hover:bg-slate-50 transition-colors cursor-pointer group"
                    >
                      <td className="py-2 px-4 font-mono text-slate-900 font-medium whitespace-nowrap">
                        <span>{job.job_id}</span>
                        {job.isSyntheticTest && (
                          <span className="ml-2 text-xs font-sans font-normal text-amber-700">
                            · synthetic test
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-4 whitespace-nowrap">
                        {job.service ? (
                          <span className="text-slate-700">{job.service}</span>
                        ) : (
                          <span className="text-amber-700 font-mono text-xs">(missing)</span>
                        )}
                      </td>
                      <td className="py-2 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                        {job.slot ? (
                          <span className="text-slate-700">{job.slot}</span>
                        ) : (
                          <span className="text-amber-700 text-xs">(missing)</span>
                        )}
                      </td>
                      <td className="py-2 px-4 font-mono text-xs whitespace-nowrap">
                        {renderStatusText(job.status)}
                      </td>
                      <td className="py-2 px-4 font-mono text-xs whitespace-nowrap">
                        {job.technician ? (
                          <span className="text-slate-700">{job.technician}</span>
                        ) : (
                          <span className="text-amber-700">(missing)</span>
                        )}
                      </td>
                      <td
                        className="py-2 px-4 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-3 text-xs font-medium">
                          <button
                            onClick={() => navigateTo(`/jobs/${job.job_id}`)}
                            className="text-slate-700 hover:text-blue-700 transition-colors cursor-pointer inline-flex items-center gap-1"
                          >
                            <span>Detail</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                          <span className="text-slate-300" aria-hidden="true">|</span>
                          <button
                            onClick={() => navigateTo(`/jobs/${job.job_id}/complete`)}
                            className={`transition-colors cursor-pointer ${
                              canComplete
                                ? 'text-blue-700 hover:text-blue-900'
                                : 'text-slate-500 hover:text-red-700'
                            }`}
                          >
                            {canComplete ? 'Complete' : 'Check guard'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
