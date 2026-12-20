import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Download,
  ExternalLink,
} from 'lucide-react';
import {
  NAVIGATION_MAP_NODES,
  STATUS_TRANSITION_MATRIX,
} from '../data/practiceData';
import { RouteNodeSpec } from '../types/fieldService';
import { downloadTextFile } from '../lib/routeGuards';
import { navigateTo } from '../lib/router';

interface EdgeDef {
  id: string;
  from: string;
  to: string;
  label: string;
  kind: 'primary' | 'guard' | 'return';
  path: string;
  labelX: number;
  labelY: number;
}

const EDGES: EdgeDef[] = [
  {
    id: 'e-list-detail',
    from: 'jobs-list',
    to: 'job-detail',
    label: 'select :job_id',
    kind: 'primary',
    path: 'M 265 212 L 350 212',
    labelX: 307,
    labelY: 202,
  },
  {
    id: 'e-detail-list',
    from: 'job-detail',
    to: 'jobs-list',
    label: 'back (keep filters)',
    kind: 'return',
    path: 'M 350 236 L 265 236',
    labelX: 307,
    labelY: 252,
  },
  {
    id: 'e-detail-complete',
    from: 'job-detail',
    to: 'job-complete',
    label: 'G-02 / G-03 / G-04',
    kind: 'primary',
    path: 'M 575 212 L 660 212',
    labelX: 617,
    labelY: 202,
  },
  {
    id: 'e-complete-detail',
    from: 'job-complete',
    to: 'job-detail',
    label: 'cancel',
    kind: 'return',
    path: 'M 660 236 L 575 236',
    labelX: 617,
    labelY: 252,
  },
  {
    id: 'e-complete-done',
    from: 'job-complete',
    to: 'completion-done',
    label: 'confirm -> closed',
    kind: 'primary',
    path: 'M 775 165 L 775 114',
    labelX: 785,
    labelY: 143,
  },
  {
    id: 'e-done-detail',
    from: 'completion-done',
    to: 'job-detail',
    label: 'view updated record',
    kind: 'return',
    path: 'M 660 72 L 462 72 L 462 165',
    labelX: 558,
    labelY: 63,
  },
  {
    id: 'e-list-empty',
    from: 'jobs-list',
    to: 'empty-filter',
    label: '0 matches',
    kind: 'guard',
    path: 'M 157 273 L 157 335',
    labelX: 165,
    labelY: 308,
  },
  {
    id: 'e-detail-notfound',
    from: 'job-detail',
    to: 'guard-not-found',
    label: 'G-01 missing/404',
    kind: 'guard',
    path: 'M 462 273 L 462 335',
    labelX: 470,
    labelY: 308,
  },
  {
    id: 'e-complete-blocked',
    from: 'job-complete',
    to: 'guard-blocked',
    label: 'G-02 closed / G-03 blank',
    kind: 'guard',
    path: 'M 775 273 L 775 335',
    labelX: 783,
    labelY: 308,
  },
];

export const NavigationMapView: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('job-detail');
  const svgRef = useRef<SVGSVGElement>(null);

  const selectedNode: RouteNodeSpec =
    NAVIGATION_MAP_NODES.find((n) => n.id === selectedId) ?? NAVIGATION_MAP_NODES[0];

  const handleDownloadSvg = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const raw = serializer.serializeToString(svgRef.current);
    downloadTextFile('navigation-map.svg', raw, 'image/svg+xml;charset=utf-8');
  };

  const handleDownloadJson = () => {
    const payload = JSON.stringify(
      {
        project: 'FieldRoute Navigation Design',
        source: 'practice-data.csv (24 synthetic records, 5 fields)',
        routes: NAVIGATION_MAP_NODES.map(({ svgX, svgY, svgW, svgH, ...rest }) => {
          void svgX;
          void svgY;
          void svgW;
          void svgH;
          return rest;
        }),
        edges: EDGES.map(({ from, to, label, kind }) => ({ from, to, label, kind })),
        stateTransitions: STATUS_TRANSITION_MATRIX,
      },
      null,
      2
    );
    downloadTextFile('navigation-map.json', payload, 'application/json;charset=utf-8');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Navigation Map
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Interactive architecture diagram defining the job list, detail, completion, and
            guarded error routes. Select any node to inspect its guards, parameters, and exit paths.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleDownloadSvg}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download SVG</span>
          </button>
          <button
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download JSON</span>
          </button>
        </div>
      </div>

      {/* Main Split: Diagram + Node Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span className="font-medium text-slate-900">Route Flow &amp; Guard Topology</span>
            <div className="flex items-center gap-4">
              <span>Solid blue: primary flow</span>
              <span>·</span>
              <span>Dashed red: guard/error path</span>
            </div>
          </div>

          <div className="p-4 overflow-x-auto bg-slate-50/60">
            <svg
              ref={svgRef}
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 940 460"
              className="w-full min-w-[720px] h-auto select-none"
              role="img"
              aria-label="Field service app navigation map diagram"
            >
              <defs>
                <marker
                  id="arrow-primary"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#1d4ed8" />
                </marker>
                <marker
                  id="arrow-return"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#64748b" />
                </marker>
                <marker
                  id="arrow-guard"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#b91c1c" />
                </marker>
              </defs>

              {/* Soft drafting background */}
              <rect x="0" y="0" width="940" height="460" fill="#f8fafc" />

              {/* Subtle entry label */}
              <text
                x="50"
                y="148"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="11"
                fill="#475569"
              >
                Entry: / redirects to /jobs
              </text>

              {/* Edges */}
              {EDGES.map((edge) => {
                const connected = edge.from === selectedId || edge.to === selectedId;
                const stroke =
                  edge.kind === 'primary'
                    ? '#1d4ed8'
                    : edge.kind === 'guard'
                    ? '#b91c1c'
                    : '#64748b';
                const marker =
                  edge.kind === 'primary'
                    ? 'url(#arrow-primary)'
                    : edge.kind === 'guard'
                    ? 'url(#arrow-guard)'
                    : 'url(#arrow-return)';

                return (
                  <g key={edge.id} opacity={connected ? 1 : 0.65}>
                    <path
                      d={edge.path}
                      fill="none"
                      stroke={stroke}
                      strokeWidth={connected ? 2.2 : 1.5}
                      strokeDasharray={edge.kind === 'guard' ? '5 4' : undefined}
                      markerEnd={marker}
                    />
                    <text
                      x={edge.labelX}
                      y={edge.labelY}
                      textAnchor={edge.kind === 'guard' || edge.id === 'e-complete-done' ? 'start' : 'middle'}
                      fontFamily="IBM Plex Mono, monospace"
                      fontSize="10"
                      fill={edge.kind === 'guard' ? '#991b1b' : '#334155'}
                      fontWeight={connected ? 600 : 400}
                    >
                      {edge.label}
                    </text>
                  </g>
                );
              })}

              {/* Route Nodes */}
              {NAVIGATION_MAP_NODES.map((node) => {
                const isSelected = node.id === selectedId;
                const isError = node.category === 'error';
                const borderColor = isSelected
                  ? '#1d4ed8'
                  : isError
                  ? '#fca5a5'
                  : '#cbd5e1';
                const fill = isSelected
                  ? '#eff6ff'
                  : isError
                  ? '#fef2f2'
                  : '#ffffff';
                const headerColor = isError ? '#991b1b' : '#0f172a';
                const subColor = isError ? '#b91c1c' : '#1d4ed8';

                return (
                  <g
                    key={node.id}
                    onClick={() => setSelectedId(node.id)}
                    style={{ cursor: 'pointer' }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedId(node.id);
                      }
                    }}
                  >
                    <rect
                      x={node.svgX}
                      y={node.svgY}
                      width={node.svgW}
                      height={node.svgH}
                      rx={8}
                      fill={fill}
                      stroke={borderColor}
                      strokeWidth={isSelected ? 2.5 : 1.25}
                    />
                    <text
                      x={node.svgX + 14}
                      y={node.svgY + 28}
                      fontFamily="Plus Jakarta Sans, sans-serif"
                      fontSize="13.5"
                      fontWeight={700}
                      fill={headerColor}
                    >
                      {node.label}
                    </text>
                    <text
                      x={node.svgX + 14}
                      y={node.svgY + 48}
                      fontFamily="IBM Plex Mono, monospace"
                      fontSize="10.5"
                      fill={subColor}
                    >
                      {node.path}
                    </text>
                    <line
                      x1={node.svgX + 14}
                      y1={node.svgY + 60}
                      x2={node.svgX + node.svgW - 14}
                      y2={node.svgY + 60}
                      stroke={isError ? '#fecaca' : '#e2e8f0'}
                      strokeWidth={1}
                    />
                    <text
                      x={node.svgX + 14}
                      y={node.svgY + 78}
                      fontFamily="DM Sans, sans-serif"
                      fontSize="10.5"
                      fill="#475569"
                    >
                      {node.category === 'error'
                        ? 'Recovery / Guard state'
                        : node.params.length > 0
                        ? `Param: :${node.params.join(', :')}`
                        : 'Filters: status, tech, slot'}
                    </text>
                    {node.svgH > 95 && (
                      <text
                        x={node.svgX + 14}
                        y={node.svgY + 95}
                        fontFamily="DM Sans, sans-serif"
                        fontSize="10"
                        fill="#64748b"
                      >
                        {node.entryGuards.length} guard rule{node.entryGuards.length === 1 ? '' : 's'} · click to inspect
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Selected Node Inspector */}
        <div className="xl:col-span-4 bg-white border border-slate-200 rounded-lg p-5 space-y-5">
          <div>
            <div className="text-xs font-mono text-blue-700 font-medium">
              {selectedNode.category === 'error' ? 'Error / Guard Route' : 'Core Route'}
            </div>
            <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
              {selectedNode.label}
            </h2>
            <div className="mt-1 font-mono text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 break-all">
              {selectedNode.path}
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            {selectedNode.purpose}
          </p>

          <div className="space-y-1.5 border-t border-slate-100 pt-4">
            <div className="text-xs font-semibold text-slate-900">Entry Guards</div>
            <ul className="space-y-1 text-xs text-slate-600">
              {selectedNode.entryGuards.map((g) => (
                <li key={g} className="leading-relaxed">
                  · {g}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-1.5 border-t border-slate-100 pt-4">
            <div className="text-xs font-semibold text-slate-900">Allowed Exits</div>
            <ul className="space-y-2 text-xs">
              {selectedNode.allowedExits.map((ex) => (
                <li key={`${ex.to}-${ex.trigger}`} className="text-slate-600">
                  <button
                    onClick={() => setSelectedId(ex.to)}
                    className="font-medium text-blue-700 hover:text-blue-900 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>{ex.trigger}</span>
                    <ArrowRight className="w-3 h-3" />
                    <span className="font-mono text-[11px]">{ex.to}</span>
                  </button>
                  {ex.condition && (
                    <div className="text-slate-500 ml-0.5">{ex.condition}</div>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-1 border-t border-slate-100 pt-4">
            <div className="text-xs font-semibold text-slate-900">Empty / Error Handling</div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {selectedNode.emptyOrErrorState}
            </p>
          </div>

          <button
            onClick={() => navigateTo(selectedNode.liveDemoPath)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
          >
            <span>Open Live Route</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* State Transition Matrix */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            Status Transition Matrix (Completion Route Guard Rules)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4">From status</th>
                <th className="py-2.5 px-4">Target</th>
                <th className="py-2.5 px-4">Permitted</th>
                <th className="py-2.5 px-4">Rule</th>
                <th className="py-2.5 px-4">Documented behavior</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {STATUS_TRANSITION_MATRIX.map((row) => (
                <tr key={`${row.from}-${row.ruleId}`} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-mono font-medium text-slate-900">{row.from}</td>
                  <td className="py-3 px-4 font-mono text-slate-700">{row.to}</td>
                  <td className="py-3 px-4 font-mono font-semibold">
                    <span className={row.allowed ? 'text-emerald-700' : 'text-red-700'}>
                      {row.allowed ? 'ALLOWED' : 'BLOCKED'}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">{row.ruleId}</td>
                  <td className="py-3 px-4 text-slate-600">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Complete Route Contract Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            Complete Route Specification Table
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4">Route name</th>
                <th className="py-2.5 px-4">Pattern</th>
                <th className="py-2.5 px-4">Params / Query</th>
                <th className="py-2.5 px-4">Guard summary</th>
                <th className="py-2.5 px-4 text-right">Try live</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {NAVIGATION_MAP_NODES.map((node) => (
                <tr key={node.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-medium text-slate-900 whitespace-nowrap">{node.label}</td>
                  <td className="py-3 px-4 font-mono text-blue-700 whitespace-nowrap">{node.path}</td>
                  <td className="py-3 px-4 font-mono text-slate-600">
                    {node.params.length > 0 ? `:${node.params.join(', :')}` : '—'}
                    {node.queryParams.length > 0 ? ` ?${node.queryParams.join('&')}` : ''}
                  </td>
                  <td className="py-3 px-4 text-slate-600 max-w-sm">{node.entryGuards[0]}</td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      onClick={() => navigateTo(node.liveDemoPath)}
                      className="font-medium text-blue-700 hover:text-blue-900 cursor-pointer"
                    >
                      Open →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
