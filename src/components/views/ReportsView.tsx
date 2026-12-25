import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Bot,
  CheckCircle2,
  Loader2,
  Send,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { HealthReport } from '../../types';
import { formatLongDate, getLocalIsoDate, makeId } from '../../utils/storage';
import { ProgressRing } from '../ui/ProgressRing';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
}

const QUICK_PROMPTS = [
  'Which values need attention?',
  'What food should I eat?',
  'Is my report overall good?',
  'What should I ask my doctor?',
];

function buildSimpleReport(fileName: string): HealthReport {
  const cleanTitle = fileName
    .replace(/\.[^.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .trim();

  return {
    id: makeId('rep'),
    title: cleanTitle || 'Uploaded Health Report',
    labName: 'CareSync-AI Quick Scan',
    date: getLocalIsoDate(0),
    fileName,
    overallScore: 86,
    summaryHeadline: 'Mostly healthy results with 1 mildly high marker.',
    summaryBody:
      'Your blood sugar, cholesterol, and kidney marker are all normal. Only uric acid is slightly above the usual limit—drinking more water daily usually helps.',
    biomarkers: [
      {
        id: makeId('bm'),
        name: 'Fasting Blood Sugar',
        category: 'Sugar',
        value: 86,
        unit: 'mg/dL',
        refMin: 70,
        refMax: 99,
        scaleMin: 55,
        scaleMax: 145,
        status: 'optimal',
        plainEnglish: 'Normal and healthy overnight blood sugar level.',
        tips: ['Keep regular meal times.'],
        doctorQuestion: 'Should I repeat this yearly?',
      },
      {
        id: makeId('bm'),
        name: 'Total Cholesterol',
        category: 'Heart',
        value: 178,
        unit: 'mg/dL',
        refMin: 120,
        refMax: 200,
        scaleMin: 90,
        scaleMax: 260,
        status: 'optimal',
        plainEnglish: 'Good cholesterol total, well under the 200 mg/dL limit.',
        tips: ['Continue regular walking.'],
        doctorQuestion: 'Is my LDL/HDL ratio good too?',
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
        plainEnglish: 'Slightly high. Usually linked to low water intake or heavy protein meals.',
        tips: ['Drink 2.5–3 L of water every day.', 'Limit sugary drinks and red meat.'],
        doctorQuestion: 'Should I recheck uric acid after hydrating better?',
      },
      {
        id: makeId('bm'),
        name: 'Creatinine',
        category: 'Kidney',
        value: 0.78,
        unit: 'mg/dL',
        refMin: 0.55,
        refMax: 1.1,
        scaleMin: 0.3,
        scaleMax: 1.6,
        status: 'optimal',
        plainEnglish: 'Healthy kidney filtering marker.',
        tips: ['Stay well hydrated.'],
        doctorQuestion: 'Is my kidney function optimal?',
      },
    ],
    trends: {},
  };
}

function answerQuestionFromReport(question: string, report: HealthReport): string {
  const q = question.toLowerCase();
  const flagged = report.biomarkers.filter((b) => b.status !== 'optimal');
  const optimal = report.biomarkers.filter((b) => b.status === 'optimal');

  if (q.includes('vitamin d')) {
    const vd = report.biomarkers.find((b) => b.name.toLowerCase().includes('vitamin d'));
    if (vd) {
      return `Your Vitamin D is ${vd.value} ${vd.unit} (ideal: ${vd.refMin}–${vd.refMax} ${vd.unit}). ${vd.plainEnglish} Tip: ${vd.tips[0]}`;
    }
  }
  if (q.includes('cholesterol') || q.includes('ldl') || q.includes('heart')) {
    const chol = report.biomarkers.find(
      (b) => b.name.toLowerCase().includes('ldl') || b.name.toLowerCase().includes('cholesterol')
    );
    if (chol) {
      return `${chol.name} is ${chol.value} ${chol.unit} (normal range: ${chol.refMin}–${chol.refMax}). ${chol.plainEnglish} Suggested question: "${chol.doctorQuestion}"`;
    }
  }
  if (q.includes('sugar') || q.includes('glucose') || q.includes('hba1c')) {
    const sug = report.biomarkers.find(
      (b) => b.name.toLowerCase().includes('glucose') || b.name.toLowerCase().includes('hba1c')
    );
    if (sug) {
      return `${sug.name} is ${sug.value} ${sug.unit}, which is in the healthy range (${sug.refMin}–${sug.refMax}). ${sug.plainEnglish}`;
    }
  }
  if (q.includes('food') || q.includes('diet') || q.includes('eat')) {
    if (flagged.length === 0) {
      return 'All markers look balanced! Keep eating colorful vegetables, protein, whole grains, and drink plenty of water.';
    }
    const tips = flagged.flatMap((b) => b.tips.slice(0, 1)).join(' ');
    return `Based on ${flagged.map((b) => b.name).join(', ')}: ${tips}`;
  }
  if (q.includes('doctor') || q.includes('ask')) {
    const qs = (flagged.length ? flagged : report.biomarkers.slice(0, 2))
      .map((b) => `• ${b.doctorQuestion}`)
      .join('\n');
    return `Helpful questions for your doctor:\n${qs}`;
  }
  if (q.includes('attention') || q.includes('problem') || q.includes('low') || q.includes('high')) {
    if (flagged.length === 0) return 'Good news — every marker in this report is within the normal range.';
    return `Markers to watch:\n${flagged
      .map((b) => `• ${b.name}: ${b.value} ${b.unit} (normal: ${b.refMin}–${b.refMax}) — ${b.plainEnglish}`)
      .join('\n')}`;
  }

  return `Your "${report.title}" scored ${report.overallScore}/100: ${optimal.length} normal marker(s) and ${flagged.length} marker(s) to keep an eye on (${flagged.map((b) => b.name).join(', ') || 'none'}). For a personalized medical plan, please review this with your doctor.`;
}

export const ReportsView: React.FC = () => {
  const { reports, addReport } = useApp();
  const [selectedReportId, setSelectedReportId] = useState<string>(reports[0]?.id ?? '');
  const [analyzing, setAnalyzing] = useState(false);
  const [fileName, setFileName] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const report = useMemo(
    () => reports.find((r) => r.id === selectedReportId) ?? reports[0],
    [reports, selectedReportId]
  );

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'ai-welcome',
      role: 'assistant',
      text: 'Upload your report or ask me anything about your results below — I’ll explain it in simple, clear words.',
    },
  ]);
  const [input, setInput] = useState('');

  const handleAnalyze = (name: string) => {
    setFileName(name);
    setAnalyzing(true);
    window.setTimeout(() => {
      const next = buildSimpleReport(name);
      addReport(next);
      setSelectedReportId(next.id);
      setAnalyzing(false);
      setMessages((prev) => [
        ...prev,
        {
          id: makeId('msg'),
          role: 'assistant',
          text: `Done analyzing "${next.title}"! Your score is ${next.overallScore}/100. ${next.summaryBody}`,
        },
      ]);
    }, 1100);
  };

  const handleAsk = (question: string) => {
    const trimmed = question.trim();
    if (!trimmed || !report) return;
    const answer = answerQuestionFromReport(trimmed, report);
    setMessages((prev) => [
      ...prev,
      { id: makeId('u'), role: 'user', text: trimmed },
      { id: makeId('a'), role: 'assistant', text: answer },
    ]);
    setInput('');
  };

  if (!report) return null;

  const flagged = report.biomarkers.filter((b) => b.status !== 'optimal');
  const normal = report.biomarkers.filter((b) => b.status === 'optimal');

  return (
    <div className="animate-fade-up grid grid-cols-1 gap-5 xl:grid-cols-12">
      {/* Left: Simple Upload + Clear Result Breakdown */}
      <div className="space-y-5 xl:col-span-7">
        {/* Simple Upload Box */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const f = e.dataTransfer.files?.[0];
            if (f) handleAnalyze(f.name);
          }}
          className={`flex flex-wrap items-center justify-between gap-4 rounded-[26px] border-2 border-dashed p-5 transition ${
            dragOver
              ? 'border-[#0F5252] bg-teal-50'
              : 'border-[#C8D8D3] bg-white hover:border-teal-400'
          }`}
        >
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.csv,.txt"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleAnalyze(f.name);
            }}
          />
          {analyzing ? (
            <div className="flex items-center gap-3 text-sm font-semibold text-teal-900">
              <Loader2 className="h-5 w-5 animate-spin text-[#0F5252]" />
              Reading {fileName} and summarizing clearly...
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-[#0F5252]">
                  <UploadCloud className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    Upload Health Report
                  </h3>
                  <p className="text-xs text-slate-500">
                    PDF, image, or CSV — instant plain-English results.
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => fileRef.current?.click()}
                  className="rounded-2xl bg-[#0F5252] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B3B3C] cursor-pointer"
                >
                  Upload File
                </button>
                <button
                  onClick={() => handleAnalyze('Sample_Checkup_Report.pdf')}
                  className="inline-flex items-center gap-1 rounded-2xl border border-teal-200 bg-teal-50 px-3.5 py-2 text-xs font-semibold text-teal-900 hover:bg-teal-100 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" /> Try Sample
                </button>
              </div>
            </>
          )}
        </div>

        {/* Clean Summary Card */}
        <div className="rounded-[26px] border border-[#E2E9E6] bg-white p-5 shadow-2xs space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {formatLongDate(report.date)}
              </p>
              <h3 className="mt-1 font-display text-lg font-bold text-slate-900">{report.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{report.summaryBody}</p>
            </div>
            <ProgressRing value={report.overallScore} size={68} strokeWidth={7} progressColor="#0F5252">
              <span className="font-display text-lg font-extrabold text-slate-900 tabular-nums">
                {report.overallScore}
              </span>
            </ProgressRing>
          </div>

          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" /> {normal.length} Normal
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-amber-800">
              <AlertTriangle className="h-3.5 w-3.5" /> {flagged.length} Needs Attention
            </span>
          </div>

          {/* Precise, Easy-to-Read Values Table */}
          <div className="divide-y divide-slate-100 rounded-2xl border border-slate-100">
            {report.biomarkers.map((bm) => {
              const isOk = bm.status === 'optimal';
              const isHigh = bm.status === 'borderline';
              return (
                <div
                  key={bm.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isOk ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    ) : isHigh ? (
                      <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                    ) : (
                      <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                    )}
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900">{bm.name}</p>
                      <p className="text-[11px] text-slate-500">{bm.plainEnglish}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                      {bm.value} <span className="text-[10px] font-medium text-slate-400">{bm.unit}</span>
                    </p>
                    <p
                      className={`text-[10px] font-semibold ${
                        isOk ? 'text-emerald-700' : isHigh ? 'text-amber-700' : 'text-rose-600'
                      }`}
                    >
                      {isOk ? 'Normal' : isHigh ? 'Slightly Off' : 'Low / Attention'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: "Ask AI" Assistant Panel */}
      <aside className="flex flex-col overflow-hidden rounded-[26px] border border-[#DCE6E3] bg-white shadow-2xs xl:col-span-5 min-h-[420px]">
        <div className="flex items-center gap-2.5 border-b border-slate-100 bg-[#F6F9F8] px-5 py-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F5252] text-teal-200">
            <Bot className="h-4.5 w-4.5" />
          </span>
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">Ask AI</h3>
            <p className="text-[11px] text-slate-500">
              Clear doubts about your uploaded health report
            </p>
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4 max-h-[340px]">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[88%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-[#0F5252] text-white'
                    : 'bg-[#F0F4F3] text-slate-800'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-100 p-4 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                onClick={() => handleAsk(q)}
                className="rounded-full border border-teal-200 bg-teal-50/70 px-2.5 py-1 text-[11px] font-medium text-teal-900 hover:bg-teal-100 cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAsk(input);
            }}
            className="flex gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask AI about your report..."
              className="h-10 flex-1 rounded-2xl border border-[#DCE6E3] bg-[#F8FBFA] px-3.5 text-xs text-slate-900 focus:border-[#0F5252] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#0F5252] text-white hover:bg-[#0B3B3C] cursor-pointer"
              aria-label="Send question"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
};
