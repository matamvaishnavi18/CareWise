import React, { useMemo, useState } from 'react';
import {
  Search,
  Stethoscope,
  Pill,
  FileBarChart2,
  ClipboardList,
  ArrowRight,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const CommandPalette: React.FC = () => {
  const {
    searchOpen,
    setSearchOpen,
    doctors,
    medicines,
    reports,
    prescriptions,
    setSelectedDoctorId,
    navigateToSection,
  } = useApp();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const match = (s: string) => s.toLowerCase().includes(q);
    return {
      doctors: doctors
        .filter((d) => !q || match(d.name) || match(d.specialty) || match(d.clinic) || match(d.area))
        .slice(0, 4),
      medicines: medicines
        .filter((m) => !q || match(m.name) || match(m.purpose) || match(m.prescribedBy))
        .slice(0, 3),
      reports: reports
        .filter((r) => !q || match(r.title) || match(r.labName))
        .slice(0, 2),
      prescriptions: prescriptions
        .filter((rx) => !q || match(rx.diagnosis) || match(rx.doctorName) || match(rx.rxNumber))
        .slice(0, 2),
    };
  }, [query, doctors, medicines, reports, prescriptions]);

  if (!searchOpen) return null;

  const totalCount =
    results.doctors.length +
    results.medicines.length +
    results.reports.length +
    results.prescriptions.length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/40 px-4 pt-[12vh] backdrop-blur-xs"
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="animate-scale-in w-full max-w-xl overflow-hidden rounded-3xl border border-[#DCE6E3] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
          <Search className="h-5 w-5 text-teal-700 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search doctors, specialties, medicines, reports, or Rx..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <kbd className="hidden rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-500 sm:inline-block">
            ESC
          </kbd>
        </div>

        <div className="max-h-[58vh] overflow-y-auto p-3 space-y-4">
          {totalCount === 0 && (
            <div className="py-10 text-center text-sm text-slate-400">
              No matches found for “{query}”.
            </div>
          )}

          {results.doctors.length > 0 && (
            <div>
              <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Doctors
              </p>
              {results.doctors.map((d) => (
                <button
                  key={d.id}
                  onClick={() => {
                    setSelectedDoctorId(d.id);
                    navigateToSection('doctors');
                    setSearchOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-left hover:bg-teal-50/70 transition cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-50 text-teal-800 shrink-0">
                      <Stethoscope className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{d.name}</p>
                      <p className="truncate text-xs text-slate-500">
                        {d.specialty} · {d.clinic} · {d.currentWaiting} waiting
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-300 shrink-0" />
                </button>
              ))}
            </div>
          )}

          {results.medicines.length > 0 && (
            <div>
              <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Medicines
              </p>
              {results.medicines.map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    navigateToSection('medicines');
                    setSearchOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-left hover:bg-teal-50/70 transition cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 shrink-0">
                      <Pill className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{m.name}</p>
                      <p className="truncate text-xs text-slate-500">
                        {m.scheduledTime} · {m.instruction} · {m.remainingUnits} left
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-300 shrink-0" />
                </button>
              ))}
            </div>
          )}

          {results.reports.length > 0 && (
            <div>
              <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Health Reports
              </p>
              {results.reports.map((r) => (
                <button
                  key={r.id}
                  onClick={() => {
                    navigateToSection('reports');
                    setSearchOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-left hover:bg-teal-50/70 transition cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-700 shrink-0">
                      <FileBarChart2 className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{r.title}</p>
                      <p className="truncate text-xs text-slate-500">
                        Score {r.overallScore}/100 · {r.labName}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-300 shrink-0" />
                </button>
              ))}
            </div>
          )}

          {results.prescriptions.length > 0 && (
            <div>
              <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Prescriptions
              </p>
              {results.prescriptions.map((rx) => (
                <button
                  key={rx.id}
                  onClick={() => {
                    navigateToSection('prescriptions');
                    setSearchOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-left hover:bg-teal-50/70 transition cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-700 shrink-0">
                      <ClipboardList className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{rx.diagnosis}</p>
                      <p className="truncate text-xs text-slate-500">
                        {rx.rxNumber} · {rx.doctorName}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-300 shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
