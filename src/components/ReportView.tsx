import React, { useState } from 'react';
import { Download, CheckSquare, Square, ArrowRight } from 'lucide-react';
import {
  ASSUMPTIONS,
  DATA_DICTIONARY,
  DESIGN_DECISIONS,
  LIMITATIONS,
  RAW_DICTIONARY_CSV,
  RAW_PRACTICE_CSV,
  RAW_VALIDATION_TEMPLATE_CSV,
} from '../data/practiceData';
import {
  buildJobsCsv,
  buildValidationCsv,
  downloadTextFile,
} from '../lib/routeGuards';
import { JobRecord, ValidationCaseResult } from '../types/fieldService';

interface ReportViewProps {
  jobs: JobRecord[];
  validationResults: ValidationCaseResult[];
}

type FileTab = 'practice' | 'working' | 'dictionary' | 'template' | 'results';

export const ReportView: React.FC<ReportViewProps> = ({
  jobs,
  validationResults,
}) => {
  const [activeFile, setActiveFile] = useState<FileTab>('practice');
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({
    'chk-map': true,
    'chk-files': true,
    'chk-readme': true,
    'chk-routes': true,
    'chk-val': true,
    'chk-hygiene': true,
  });

  const allTestsPassed = validationResults.slice(0, 3).every((t) => t.pass_fail === 'PASS');

  const files: Record<FileTab, { name: string; label: string; content: string; note: string }> = {
    practice: {
      name: 'practice-data.csv',
      label: 'Original practice-data.csv',
      content: RAW_PRACTICE_CSV,
      note: 'Unaltered 24 supplied records (5 columns). Note: unpadded "9:00" preserved verbatim; visually clipped "Consultatio" restored to "Consultation".',
    },
    working: {
      name: 'working-practice-data.csv',
      label: 'Working Copy CSV',
      content: buildJobsCsv(jobs),
      note: 'Live working copy reflecting any completions or synthetic test rows loaded during your session.',
    },
    dictionary: {
      name: 'data-dictionary.csv',
      label: 'data-dictionary.csv',
      content: RAW_DICTIONARY_CSV,
      note: 'Preserves exact visible prefix of clipped meaning_or_unit column alongside documented completions.',
    },
    template: {
      name: 'validation-template.csv',
      label: 'validation-template.csv (blank)',
      content: RAW_VALIDATION_TEMPLATE_CSV,
      note: 'Original supplied blank test template (T01–T03).',
    },
    results: {
      name: 'validation-results.csv',
      label: 'validation-results.csv (output)',
      content: buildValidationCsv(validationResults),
      note: 'Completed validation output populated directly from the live Validation Evidence runner.',
    },
  };

  const currentFile = files[activeFile];

  const checklist = [
    { id: 'chk-map', label: 'Navigation map deliverable is present and inspectable.' },
    { id: 'chk-routes', label: 'Job list (/jobs), detail (/jobs/:job_id), and completion (/jobs/:job_id/complete) routes work end-to-end.' },
    { id: 'chk-val', label: `At least three validation cases (T01–T03) include expected, observed, and evidence (${allTestsPassed ? 'all 3 currently PASS' : 'run tests in Validation view'}).` },
    { id: 'chk-files', label: 'Original input and working output files are separate and identifiable.' },
    { id: 'chk-readme', label: 'Inputs, assumptions, setup, decisions, and limitations are documented.' },
    { id: 'chk-hygiene', label: 'No passwords, API keys, or real personal/customer records exist; synthetic test rows are labeled.' },
  ];

  const workflowSteps = [
    {
      step: '01',
      title: 'Preserve supplied inputs',
      detail: 'Keep practice-data.csv (24 rows, 5 fields), data-dictionary.csv, and validation-template.csv untouched under public/data/.',
    },
    {
      step: '02',
      title: 'Record assumptions & constraints',
      detail: 'Document screenshot clipping, unpadded slot strings, missing-value policy, and completion guard rules (G-01 to G-04).',
    },
    {
      step: '03',
      title: 'Implement route architecture',
      detail: 'Build hash-routed /jobs, /jobs/:job_id, and /jobs/:job_id/complete views backed by a single shared pure guard module.',
    },
    {
      step: '04',
      title: 'Validate & export evidence',
      detail: 'Run T01–T03 (plus T04–T06) against live guard logic, record observed outputs, and export CSV/JSON/SVG deliverables.',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Report, Assumptions &amp; Source Files
        </h1>
        <p className="mt-1 text-sm text-slate-600 max-w-2xl">
          Reproducible README documentation covering the original-to-output workflow, data dictionary,
          design decisions, assumptions, limitations, and downloadable CSV inputs/outputs.
        </p>
      </div>

      {/* Original-to-Output Workflow */}
      <section className="space-y-3">
        <h2 className="font-display text-base font-semibold text-slate-900">
          Original-to-Output Workflow
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {workflowSteps.map((s) => (
            <div key={s.step} className="bg-white border border-slate-200 rounded-lg p-4 space-y-1.5">
              <div className="font-mono text-xs font-semibold text-blue-700">
                Stage {s.step}
              </div>
              <div className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                <span>{s.title}</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{s.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Data Dictionary */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            Data Dictionary (Exact Source Fields &amp; Screenshot Clipping Notes)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4 font-mono">field</th>
                <th className="py-2.5 px-4 font-mono">example</th>
                <th className="py-2.5 px-4">Visible prefix (source image)</th>
                <th className="py-2.5 px-4">Documented meaning &amp; format notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {DATA_DICTIONARY.map((d) => (
                <tr key={d.field} className="align-top">
                  <td className="py-3 px-4 font-mono font-semibold text-slate-900 whitespace-nowrap">{d.field}</td>
                  <td className="py-3 px-4 font-mono text-slate-700 whitespace-nowrap">{d.example}</td>
                  <td className="py-3 px-4 font-mono text-slate-500 whitespace-nowrap">"{d.visiblePrefix}"</td>
                  <td className="py-3 px-4 text-slate-600 leading-relaxed">
                    <div className="text-slate-900">{d.meaningOrUnit}</div>
                    <div className="text-slate-500 mt-0.5">{d.formatNotes}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Assumptions & Decisions Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            Input Assumptions
          </h2>
          <div className="divide-y divide-slate-100">
            {ASSUMPTIONS.map((item) => (
              <div key={item.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                <div className="text-xs font-semibold text-slate-900">
                  <span className="font-mono text-blue-700 mr-1.5">{item.id}</span>
                  {item.title}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{item.detail}</p>
                <p className="text-xs text-slate-500 leading-relaxed">
                  <ArrowRight className="w-3 h-3 inline mr-1 -mt-0.5" />
                  {item.impact}
                </p>
              </div>
            ))}
          </div>
        </section>

        <div className="space-y-6">
          <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
            <h2 className="font-display text-sm font-semibold text-slate-900">
              Design Decisions
            </h2>
            <div className="divide-y divide-slate-100">
              {DESIGN_DECISIONS.map((item) => (
                <div key={item.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <div className="text-xs font-semibold text-slate-900">
                    <span className="font-mono text-blue-700 mr-1.5">{item.id}</span>
                    {item.title}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
            <h2 className="font-display text-sm font-semibold text-slate-900">
              Known Limitations
            </h2>
            <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
              {LIMITATIONS.map((lim, i) => (
                <li key={i}>· {lim}</li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* File Inspector */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            Input &amp; Output File Inspector
          </h2>
          <button
            onClick={() => downloadTextFile(currentFile.name, currentFile.content, 'text/csv;charset=utf-8')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download {currentFile.name}</span>
          </button>
        </div>

        <div className="px-5 pt-3 border-b border-slate-200 flex items-center gap-1 overflow-x-auto">
          {(Object.keys(files) as FileTab[]).map((tab) => {
            const active = activeFile === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveFile(tab)}
                className={`px-3 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-blue-700 text-blue-700'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {files[tab].name}
              </button>
            );
          })}
        </div>

        <div className="p-5 space-y-3">
          <p className="text-xs text-slate-600">{currentFile.note}</p>
          <pre className="p-4 bg-slate-50 border border-slate-200 rounded-lg overflow-x-auto text-xs font-mono text-slate-800 leading-relaxed max-h-80">
            {currentFile.content}
          </pre>
        </div>
      </section>

      {/* Submission Checklist */}
      <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
        <h2 className="font-display text-sm font-semibold text-slate-900">
          Submission Checklist
        </h2>
        <div className="space-y-2">
          {checklist.map((item) => {
            const checked = !!checkedItems[item.id];
            return (
              <button
                key={item.id}
                onClick={() =>
                  setCheckedItems((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                }
                className="w-full flex items-start gap-2.5 text-left text-xs text-slate-700 hover:text-slate-900 cursor-pointer"
              >
                {checked ? (
                  <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                )}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
