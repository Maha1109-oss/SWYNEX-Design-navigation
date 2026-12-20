import React, { useState, useRef, useEffect } from 'react';
import {
  ListChecks,
  FileText,
  CheckSquare,
  GitBranch,
  ShieldCheck,
  BookOpen,
  Download,
  RotateCcw,
  Menu,
  X,
  ChevronRight,
} from 'lucide-react';
import { AppRoute, navigateTo } from '../lib/router';
import {
  buildJobsCsv,
  buildValidationCsv,
  downloadTextFile,
} from '../lib/routeGuards';
import {
  NAVIGATION_MAP_NODES,
  RAW_DICTIONARY_CSV,
  RAW_PRACTICE_CSV,
  STATUS_TRANSITION_MATRIX,
} from '../data/practiceData';
import { JobRecord, ValidationCaseResult } from '../types/fieldService';

interface LayoutProps {
  route: AppRoute;
  activeJobId: string;
  jobs: JobRecord[];
  validationResults: ValidationCaseResult[];
  hasMutations: boolean;
  onResetData: () => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  route,
  activeJobId,
  jobs,
  validationResults,
  hasMutations,
  onResetData,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(event.target as Node)) {
        setExportOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNav = (path: string) => {
    navigateTo(path);
    setMobileOpen(false);
  };

  const breadcrumbs = (() => {
    const items: Array<{ label: string; path?: string }> = [
      { label: 'FieldRoute', path: '/jobs' },
    ];
    if (route.view === 'jobs') {
      items.push({ label: 'jobs' });
    } else if (route.view === 'job-detail') {
      items.push({ label: 'jobs', path: '/jobs' });
      items.push({ label: route.jobId || '(empty)' });
    } else if (route.view === 'job-complete') {
      items.push({ label: 'jobs', path: '/jobs' });
      items.push({ label: route.jobId || '(empty)', path: `/jobs/${route.jobId}` });
      items.push({ label: 'complete' });
    } else if (route.view === 'navigation-map') {
      items.push({ label: 'navigation-map' });
    } else if (route.view === 'validation') {
      items.push({ label: 'validation' });
    } else if (route.view === 'report') {
      items.push({ label: 'report' });
    }
    return items;
  })();

  const handleExport = (kind: 'nav-json' | 'validation-csv' | 'working-csv' | 'original-csv' | 'dictionary-csv') => {
    if (kind === 'nav-json') {
      const payload = JSON.stringify(
        {
          project: 'FieldRoute Simulated Field Service Navigation Design',
          routes: NAVIGATION_MAP_NODES.map((n) => ({
            id: n.id,
            label: n.label,
            path: n.path,
            category: n.category,
            params: n.params,
            queryParams: n.queryParams,
            entryGuards: n.entryGuards,
            allowedExits: n.allowedExits,
            emptyOrErrorState: n.emptyOrErrorState,
          })),
          stateTransitions: STATUS_TRANSITION_MATRIX,
        },
        null,
        2
      );
      downloadTextFile('navigation-map.json', payload, 'application/json;charset=utf-8');
    } else if (kind === 'validation-csv') {
      downloadTextFile('validation-results.csv', buildValidationCsv(validationResults), 'text/csv;charset=utf-8');
    } else if (kind === 'working-csv') {
      downloadTextFile('working-practice-data.csv', buildJobsCsv(jobs), 'text/csv;charset=utf-8');
    } else if (kind === 'original-csv') {
      downloadTextFile('practice-data.csv', RAW_PRACTICE_CSV, 'text/csv;charset=utf-8');
    } else if (kind === 'dictionary-csv') {
      downloadTextFile('data-dictionary.csv', RAW_DICTIONARY_CSV, 'text/csv;charset=utf-8');
    }
    setExportOpen(false);
  };

  const navItemClass = (active: boolean) =>
    `w-full flex items-center gap-2.5 px-3 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 text-left ${
      active
        ? 'bg-blue-50 text-blue-700'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
    }`;

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="h-14 flex items-center justify-between px-5 border-b border-slate-200">
        <button
          onClick={() => handleNav('/jobs')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
        >
          FieldRoute
        </button>
        <button
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-md"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6" aria-label="Workspace navigation">
        <div>
          <div className="px-3 mb-2 text-xs font-semibold text-slate-500">
            Simulated App Routes
          </div>
          <div className="space-y-1">
            <button
              onClick={() => handleNav('/jobs')}
              className={navItemClass(route.view === 'jobs')}
            >
              <ListChecks className="w-4 h-4 shrink-0" />
              <span>Job List</span>
            </button>
            <button
              onClick={() => handleNav(`/jobs/${activeJobId}`)}
              className={navItemClass(route.view === 'job-detail')}
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>Job Detail</span>
            </button>
            <button
              onClick={() => handleNav(`/jobs/${activeJobId}/complete`)}
              className={navItemClass(route.view === 'job-complete')}
            >
              <CheckSquare className="w-4 h-4 shrink-0" />
              <span>Job Completion</span>
            </button>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-5">
          <div className="px-3 mb-2 text-xs font-semibold text-slate-500">
            Deliverables
          </div>
          <div className="space-y-1">
            <button
              onClick={() => handleNav('/navigation-map')}
              className={navItemClass(route.view === 'navigation-map')}
            >
              <GitBranch className="w-4 h-4 shrink-0" />
              <span>Navigation Map</span>
            </button>
            <button
              onClick={() => handleNav('/validation')}
              className={navItemClass(route.view === 'validation')}
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Validation Evidence</span>
            </button>
            <button
              onClick={() => handleNav('/report')}
              className={navItemClass(route.view === 'report')}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Report &amp; CSVs</span>
            </button>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-5">
          <div className="px-3 mb-2 text-xs font-semibold text-slate-500">
            Quick Test Routes
          </div>
          <div className="space-y-1 text-xs">
            <button
              onClick={() => handleNav('/jobs/JOB-0001')}
              className="w-full px-3 py-1.5 text-left font-mono text-slate-600 hover:text-blue-700 hover:bg-slate-100 rounded-md transition-colors truncate"
            >
              /jobs/JOB-0001 (open)
            </button>
            <button
              onClick={() => handleNav('/jobs/JOB-0003/complete')}
              className="w-full px-3 py-1.5 text-left font-mono text-slate-600 hover:text-blue-700 hover:bg-slate-100 rounded-md transition-colors truncate"
            >
              /jobs/JOB-0003/complete
            </button>
            <button
              onClick={() => handleNav('/jobs/JOB-0006/complete')}
              className="w-full px-3 py-1.5 text-left font-mono text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors truncate"
            >
              /jobs/JOB-0006/complete
            </button>
            <button
              onClick={() => handleNav('/jobs/JOB-9999')}
              className="w-full px-3 py-1.5 text-left font-mono text-slate-600 hover:text-amber-700 hover:bg-amber-50 rounded-md transition-colors truncate"
            >
              /jobs/JOB-9999 (404)
            </button>
          </div>
        </div>
      </nav>

      <div className="p-4 border-t border-slate-200 space-y-2.5">
        <div className="text-xs text-slate-500 leading-relaxed">
          Synthetic practice sandbox · {jobs.length} records loaded
        </div>
        <button
          onClick={onResetData}
          disabled={!hasMutations}
          className={`w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
            hasMutations
              ? 'border-slate-300 text-slate-700 bg-white hover:bg-slate-50 cursor-pointer'
              : 'border-slate-200 text-slate-400 bg-slate-50 cursor-not-allowed'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Practice Data</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-white border-r border-slate-200 z-20">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/30"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white border-r border-slate-200 flex flex-col h-full z-50">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        <header className="sticky top-0 z-10 h-14 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-md"
            >
              <Menu className="w-5 h-5" />
            </button>
            <nav aria-label="Route breadcrumb" className="flex items-center gap-1.5 text-sm min-w-0 overflow-hidden">
              {breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={`${crumb.label}-${idx}`}>
                  {idx > 0 && (
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                  )}
                  {crumb.path ? (
                    <button
                      onClick={() => handleNav(crumb.path!)}
                      className="text-slate-500 hover:text-slate-900 font-mono text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                    >
                      {crumb.label}
                    </button>
                  ) : (
                    <span className="text-slate-900 font-medium font-mono text-xs sm:text-sm truncate">
                      {crumb.label}
                    </span>
                  )}
                </React.Fragment>
              ))}
            </nav>
          </div>

          <div className="relative shrink-0" ref={exportRef}>
            <button
              onClick={() => setExportOpen((prev) => !prev)}
              className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Files</span>
            </button>

            {exportOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-white border border-slate-200 rounded-lg py-1.5 z-30 shadow-sm">
                <button
                  onClick={() => handleExport('nav-json')}
                  className="w-full px-3.5 py-2 text-left text-xs text-slate-700 hover:bg-slate-50 flex flex-col cursor-pointer"
                >
                  <span className="font-medium text-slate-900">navigation-map.json</span>
                  <span className="text-slate-500">Routes, guards &amp; transition rules</span>
                </button>
                <button
                  onClick={() => handleExport('validation-csv')}
                  className="w-full px-3.5 py-2 text-left text-xs text-slate-700 hover:bg-slate-50 flex flex-col cursor-pointer"
                >
                  <span className="font-medium text-slate-900">validation-results.csv</span>
                  <span className="text-slate-500">Observed outputs &amp; evidence log</span>
                </button>
                <div className="border-t border-slate-100 my-1" />
                <button
                  onClick={() => handleExport('working-csv')}
                  className="w-full px-3.5 py-2 text-left text-xs text-slate-700 hover:bg-slate-50 flex flex-col cursor-pointer"
                >
                  <span className="font-medium text-slate-900">working-practice-data.csv</span>
                  <span className="text-slate-500">Current session working copy</span>
                </button>
                <button
                  onClick={() => handleExport('original-csv')}
                  className="w-full px-3.5 py-2 text-left text-xs text-slate-700 hover:bg-slate-50 flex flex-col cursor-pointer"
                >
                  <span className="font-medium text-slate-900">practice-data.csv (original)</span>
                  <span className="text-slate-500">Unaltered 24 supplied records</span>
                </button>
                <button
                  onClick={() => handleExport('dictionary-csv')}
                  className="w-full px-3.5 py-2 text-left text-xs text-slate-700 hover:bg-slate-50 flex flex-col cursor-pointer"
                >
                  <span className="font-medium text-slate-900">data-dictionary.csv</span>
                  <span className="text-slate-500">Documented 5 source fields</span>
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
};
