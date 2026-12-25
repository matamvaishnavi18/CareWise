import React, { useMemo, useRef, useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceArea,
} from 'recharts';
import {
  UploadCloud,
  Sparkles,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Stethoscope,
  FileBarChart2,
  Info,
  Loader2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { BiomarkerStatus, HealthReport } from '../../types';
import { formatLongDate, getLocalIsoDate, makeId } from '../../utils/storage';
import { ProgressRing } from '../ui/ProgressRing';

function buildSimulatedReport(fileName: string): HealthReport {
  const cleanTitle = fileName
    .replace(/\.[^.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .trim();

  return {
    id: makeId('rep'),
    title: cleanTitle ? `${cleanTitle} (Analyzed)` : 'Uploaded Lab Panel',
    labName: 'PulseSlot Client-Side Analyzer',
    date: getLocalIsoDate(0),
    fileName,
    overallScore: 87,
    summaryHeadline: 'Healthy cardiovascular & glucose profile with mild hydration cue',
    summaryBody:
      'Simulated preview generated from your uploaded file. Blood pressure proxies, HbA1c, and kidney creatinine appear balanced. Slight elevation in resting uric acid suggests bumping daily water intake and revisiting in 6 weeks.',
    recommendedSpecialty: 'General Physician',
    recommendedDoctorId: 'doc-rohan',
    biomarkers: [
      {
        id: makeId('bm'),
        name: 'Fasting Blood Glucose',
        category: 'Metabolic',
        value: 86,
        unit: 'mg/dL',
        refMin: 70,
        refMax: 99,
        scaleMin: 55,
        scaleMax: 145,
        status: 'optimal',
        delta: -2,
        plainEnglish: 'Steady overnight sugar regulation inside the healthy center zone.',
        tips: ['Keep balanced fiber & protein at dinner.'],
        doctorQuestion: 'Should I continue annual metabolic checks?',
      },
      {
        id: makeId('bm'),
        name: 'Total Cholesterol',
        category: 'Lipids',
        value: 178,
        unit: 'mg/dL',
        refMin: 120,
        refMax: 200,
        scaleMin: 90,
        scaleMax: 260,
        status: 'optimal',
        delta: -11,
        plainEnglish: 'Comfortably beneath the 200 mg/dL guideline limit.',
        tips: ['Maintain weekly cardio and nuts/olive oil intake.'],
        doctorQuestion: 'How does my HDL/LDL split compare?',
      },
      {
        id: makeId('bm'),
        name: 'Uric Acid',
        category: 'Kidney',
        value: 6.4,
        unit: 'mg/dL',
        refMin: 2.6,
        refMax: 6.0,
        scaleMin: 1.5,
        scaleMax: 9.0,
        status: 'borderline',
        delta: 0.5,
        plainEnglish:
          'Slightly above the upper normal edge — often nudged up by mild dehydration or high-purine meals.',
        tips: ['Drink 2.5–3 L of water daily.', 'Moderate red meat and sugary beverages.'],
        doctorQuestion: 'Does mild uric acid rise warrant any change right now?',
      },
      {
        id: makeId('bm'),
        name: 'Serum Creatinine',
        category: 'Kidney',
        value: 0.78,
        unit: 'mg/dL',
        refMin: 0.55,
        refMax: 1.1,
        scaleMin: 0.3,
        scaleMax: 1.6,
        status: 'optimal',
        plainEnglish: 'Strong kidney filtration marker sitting comfortably mid-range.',
        tips: ['Stay hydrated consistently throughout the day.'],
        doctorQuestion: 'Confirm eGFR is healthy as well?',
      },
    ],
    trends: {
      glucose: {
        label: 'Fasting Glucose',
        unit: 'mg/dL',
        refMin: 70,
        refMax: 99,
        points: [
          { month: 'May', value: 93 },
          { month: 'Jul', value: 91 },
          { month: 'Sep', value: 89 },
          { month: 'Nov', value: 88 },
          { month: 'Dec', value: 86 },
        ],
      },
      uric: {
        label: 'Uric Acid',
        unit: 'mg/dL',
        refMin: 2.6,
        refMax: 6.0,
        points: [
          { month: 'May', value: 5.4 },
          { month: 'Jul', value: 5.7 },
          { month: 'Sep', value: 5.9 },
          { month: 'Nov', value: 6.1 },
          { month: 'Dec', value: 6.4 },
        ],
      },
    },
  };
}

export const ReportsView: React.FC = () => {
  const { reports, addReport, startBookingForDoctor } = useApp();
  const [selectedReportId, setSelectedReportId] = useState<string>(reports[0]?.id ?? '');
  const [statusFilter, setStatusFilter] = useState<'all' | BiomarkerStatus>('all');
  const [expandedId, setExpandedId] = useState<string | null>(reports[0]?.biomarkers[0]?.id ?? null);
  const [activeTrendKey, setActiveTrendKey] = useState<string>('');
  const [analyzingStep, setAnalyzingStep] = useState<number>(0); // 0 idle, 1..3 analyzing
  const [analyzingFileName, setAnalyzingFileName] = useState<string>('');
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const report = useMemo(
    () => reports.find((r) => r.id === selectedReportId) ?? reports[0],
    [reports, selectedReportId]
  );

  const trendKeys = report ? Object.keys(report.trends) : [];
  const currentTrendKey =
    activeTrendKey && report?.trends[activeTrendKey] ? activeTrendKey : trendKeys[0] ?? '';
  const currentTrend = report?.trends[currentTrendKey];

  const counts = useMemo(() => {
    if (!report) return { optimal: 0, borderline: 0, attention: 0 };
    return {
      optimal: report.biomarkers.filter((b) => b.status === 'optimal').length,
      borderline: report.biomarkers.filter((b) => b.status === 'borderline').length,
      attention: report.biomarkers.filter((b) => b.status === 'attention').length,
    };
  }, [report]);

  const visibleBiomarkers = useMemo(() => {
    if (!report) return [];
    return report.biomarkers.filter((b) => statusFilter === 'all' || b.status === statusFilter);
  }, [report, statusFilter]);

  const triggerAnalysis = (fileName: string) => {
    setAnalyzingFileName(fileName);
    setAnalyzingStep(1);
    window.setTimeout(() => setAnalyzingStep(2), 750);
    window.setTimeout(() => setAnalyzingStep(3), 1500);
    window.setTimeout(() => {
      const next = buildSimulatedReport(fileName);
      addReport(next);
      setSelectedReportId(next.id);
      setExpandedId(next.biomarkers[0]?.id ?? null);
      setStatusFilter('all');
      setAnalyzingStep(0);
    }, 2200);
  };

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    triggerAnalysis(files[0].name);
  };

  if (!report) return null;

  return (
    <div className="animate-fade-up space-y-6">
      {/* Upload & Report Switcher Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Upload Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            handleFiles(e.dataTransfer.files);
          }}
          className={`relative overflow-hidden rounded-[26px] border-2 border-dashed p-5 transition lg:col-span-5 ${
            dragOver
              ? 'border-[#0F5252] bg-teal-50'
              : 'border-[#C8D8D3] bg-white hover:border-teal-400'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.csv,.txt"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />

          {analyzingStep > 0 ? (
            <div className="flex h-full min-h-[150px] flex-col items-center justify-center text-center">
              <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-[#0F5252]">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
              <p className="mt-3 font-display text-sm font-bold text-slate-900">
                Analyzing {analyzingFileName}
              </p>
              <p className="mt-1 text-xs font-medium text-teal-700">
                {analyzingStep === 1
                  ? 'Step 1/3 · Extracting biomarker values...'
                  : analyzingStep === 2
                  ? 'Step 2/3 · Checking clinical reference ranges...'
                  : 'Step 3/3 · Writing plain-English summary...'}
              </p>
              <div className="mt-3 h-1.5 w-48 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-[#0F5252] transition-all duration-500"
                  style={{ width: `${analyzingStep * 33}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-[#0F5252]">
                  <UploadCloud className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-sm font-bold text-slate-900">
                    Analyze a Health Report
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Drop a PDF, image, or CSV lab report to generate an instant visual breakdown.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-2xl bg-[#0F5252] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B3B3C] transition cursor-pointer"
                >
                  Choose File
                </button>
                <button
                  onClick={() => triggerAnalysis('Heart_Wellness_Panel_Dec2026.pdf')}
                  className="inline-flex items-center gap-1 rounded-2xl border border-teal-200 bg-teal-50 px-3.5 py-2 text-xs font-semibold text-teal-900 hover:bg-teal-100 transition cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Try Demo Report
                </button>
              </div>
              <p className="flex items-center gap-1.5 text-[10px] text-slate-400">
                <Info className="h-3 w-3 shrink-0" />
                Client-side simulated preview for demonstration — not medical advice.
              </p>
            </div>
          )}
        </div>

        {/* Report Executive Summary Card */}
        <div className="flex flex-col justify-between rounded-[28px] bg-gradient-to-br from-[#0B3B3C] via-[#0F5252] to-[#136563] p-6 text-white shadow-lg shadow-teal-950/10 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-teal-100">
                  {formatLongDate(report.date)}
                </span>
                <span className="truncate text-[11px] text-teal-200/80">{report.labName}</span>
              </div>
              <h2 className="mt-2 font-display text-xl font-bold leading-snug">{report.title}</h2>
              <p className="mt-2 text-xs leading-relaxed text-teal-100/85">{report.summaryBody}</p>
            </div>

            <ProgressRing
              value={report.overallScore}
              size={88}
              strokeWidth={8}
              trackColor="rgba(255,255,255,0.18)"
              progressColor="#5EEAD4"
            >
              <span className="font-display text-2xl font-extrabold text-white tabular-nums">
                {report.overallScore}
              </span>
              <span className="text-[10px] text-teal-200">score</span>
            </ProgressRing>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
            <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
              <span className="rounded-full bg-emerald-400/20 px-2.5 py-1 text-emerald-200">
                {counts.optimal} Optimal
              </span>
              <span className="rounded-full bg-amber-400/20 px-2.5 py-1 text-amber-200">
                {counts.borderline} Borderline
              </span>
              <span className="rounded-full bg-rose-400/20 px-2.5 py-1 text-rose-200">
                {counts.attention} Attention
              </span>
            </div>

            {report.recommendedDoctorId && (
              <button
                onClick={() => startBookingForDoctor(report.recommendedDoctorId!)}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-white px-4 py-2 text-xs font-semibold text-[#0B3B3C] hover:bg-teal-50 transition cursor-pointer"
              >
                <Stethoscope className="h-3.5 w-3.5" />
                Review with {report.recommendedSpecialty}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Report History Switcher */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {reports.map((r) => {
          const active = r.id === report.id;
          return (
            <button
              key={r.id}
              onClick={() => {
                setSelectedReportId(r.id);
                setExpandedId(r.biomarkers[0]?.id ?? null);
                setStatusFilter('all');
                setActiveTrendKey('');
              }}
              className={`flex shrink-0 items-center gap-2 rounded-2xl border px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                active
                  ? 'border-[#0F5252] bg-[#0F5252] text-white shadow-xs'
                  : 'border-[#E2E9E6] bg-white text-slate-600 hover:border-teal-300'
              }`}
            >
              <FileBarChart2 className="h-3.5 w-3.5" />
              <span className="max-w-[200px] truncate">{r.title}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                  active ? 'bg-teal-300 text-teal-950' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {r.overallScore}
              </span>
            </button>
          );
        })}
      </div>

      {/* Biomarkers Explorer + Trend Chart */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Biomarker Range Explorer */}
        <section className="rounded-[26px] border border-[#E2E9E6] bg-white p-5 shadow-2xs xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Biomarker Breakdown
              </h3>
              <p className="text-xs text-slate-500">Tap any marker for plain-English guidance</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'attention', label: 'Attention' },
                  { id: 'borderline', label: 'Borderline' },
                  { id: 'optimal', label: 'Optimal' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  onClick={() => setStatusFilter(f.id)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                    statusFilter === f.id
                      ? 'bg-teal-100 text-teal-900'
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200/70'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {visibleBiomarkers.map((bm) => {
              const expanded = expandedId === bm.id;
              const markerPct = Math.max(
                3,
                Math.min(97, ((bm.value - bm.scaleMin) / (bm.scaleMax - bm.scaleMin)) * 100)
              );
              const refLeft = ((bm.refMin - bm.scaleMin) / (bm.scaleMax - bm.scaleMin)) * 100;
              const refWidth = ((bm.refMax - bm.refMin) / (bm.scaleMax - bm.scaleMin)) * 100;

              const statusIcon =
                bm.status === 'optimal' ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : bm.status === 'borderline' ? (
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-rose-600" />
                );

              return (
                <div
                  key={bm.id}
                  className={`rounded-2xl border transition ${
                    expanded
                      ? 'border-teal-300 bg-[#F7FAF9]'
                      : 'border-slate-100 bg-[#FAFBFB] hover:border-slate-200'
                  }`}
                >
                  <button
                    onClick={() => setExpandedId(expanded ? null : bm.id)}
                    className="w-full p-4 text-left cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {statusIcon}
                        <div className="min-w-0">
                          <p className="truncate font-display text-sm font-bold text-slate-900">
                            {bm.name}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {bm.category} · Ideal {bm.refMin}–{bm.refMax} {bm.unit}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <p className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                            {bm.value}{' '}
                            <span className="text-[11px] font-medium text-slate-500">
                              {bm.unit}
                            </span>
                          </p>
                          {bm.delta !== undefined && (
                            <p
                              className={`inline-flex items-center gap-0.5 font-mono text-[10px] font-semibold ${
                                bm.delta > 0 ? 'text-teal-700' : 'text-slate-500'
                              }`}
                            >
                              {bm.delta > 0 ? (
                                <TrendingUp className="h-2.5 w-2.5" />
                              ) : (
                                <TrendingDown className="h-2.5 w-2.5" />
                              )}
                              {bm.delta > 0 ? '+' : ''}
                              {bm.delta}
                            </p>
                          )}
                        </div>
                        {expanded ? (
                          <ChevronUp className="h-4 w-4 text-slate-400" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-slate-400" />
                        )}
                      </div>
                    </div>

                    {/* Visual Reference Range Gauge */}
                    <div className="relative mt-3 h-2 w-full rounded-full bg-slate-200/80">
                      <div
                        className="absolute top-0 h-full rounded-full bg-emerald-400/55"
                        style={{ left: `${refLeft}%`, width: `${refWidth}%` }}
                      />
                      <span
                        className={`absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white shadow-xs ${
                          bm.status === 'optimal'
                            ? 'bg-emerald-600'
                            : bm.status === 'borderline'
                            ? 'bg-amber-500'
                            : 'bg-rose-500'
                        }`}
                        style={{ left: `${markerPct}%` }}
                      />
                    </div>
                  </button>

                  {expanded && (
                    <div className="border-t border-slate-200/70 px-4 py-3.5 text-xs space-y-2.5">
                      <p className="leading-relaxed text-slate-700">{bm.plainEnglish}</p>
                      <div>
                        <p className="font-semibold text-teal-900">Actionable habits:</p>
                        <ul className="mt-1 list-disc pl-4 space-y-1 text-slate-600">
                          {bm.tips.map((tip, i) => (
                            <li key={i}>{tip}</li>
                          ))}
                        </ul>
                      </div>
                      <p className="rounded-xl bg-white p-2.5 text-[11px] text-slate-600 ring-1 ring-slate-200/70">
                        <strong className="text-slate-900">Ask your doctor:</strong> “
                        {bm.doctorQuestion}”
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Historical Biomarker Trend Chart */}
        <section className="flex flex-col rounded-[26px] border border-[#E2E9E6] bg-white p-5 shadow-2xs xl:col-span-5">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Historical Trend Tracker
            </h3>
            <p className="text-xs text-slate-500">
              Shaded green band shows your healthy reference target
            </p>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {trendKeys.map((key) => {
              const t = report.trends[key];
              const active = key === currentTrendKey;
              return (
                <button
                  key={key}
                  onClick={() => setActiveTrendKey(key)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#0F5252] text-white'
                      : 'bg-[#F0F4F3] text-slate-600 hover:bg-teal-50'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          {currentTrend ? (
            <div className="mt-5 flex-1 min-h-[260px]">
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart
                  data={currentTrend.points}
                  margin={{ top: 12, right: 12, left: -16, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0F5252" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#0F5252" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    domain={['dataMin - 4', 'dataMax + 6']}
                  />
                  <ReferenceArea
                    y1={currentTrend.refMin}
                    y2={currentTrend.refMax}
                    fill="#10B981"
                    fillOpacity={0.09}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '14px',
                      border: '1px solid #E2E9E6',
                      fontSize: '12px',
                    }}
                    formatter={(val) => [`${val} ${currentTrend.unit}`, currentTrend.label]}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#0F5252"
                    strokeWidth={2.5}
                    fill="url(#trendGrad)"
                    dot={{ r: 4, fill: '#0F5252', strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 6, fill: '#10B981' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
              <div className="mt-3 rounded-2xl bg-[#F4F8F7] p-3 text-xs text-slate-600">
                Target zone for <strong>{currentTrend.label}</strong>:{' '}
                <span className="font-mono font-semibold text-emerald-700">
                  {currentTrend.refMin}–{currentTrend.refMax} {currentTrend.unit}
                </span>
              </div>
            </div>
          ) : (
            <div className="py-16 text-center text-xs text-slate-400">
              No longitudinal series available for this report yet.
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
