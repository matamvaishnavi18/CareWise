import React from 'react';
import {
  ArrowRight,
  CalendarClock,
  Check,
  Clock,
  FastForward,
  FileBarChart2,
  MapPin,
  Pill,
  QrCode,
  ShieldCheck,
  Sparkles,
  Star,
  AlertCircle,
  ClipboardList,
  Video,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatLongDate, formatReadableDate } from '../../utils/storage';
import { DoctorAvatar } from '../ui/DoctorAvatar';
import { ProgressRing } from '../ui/ProgressRing';

export const OverviewView: React.FC = () => {
  const {
    bookings,
    doctors,
    medicines,
    reports,
    prescriptions,
    setActiveView,
    setSelectedDoctorId,
    startBookingForDoctor,
    setMedicineStatus,
    advanceQueue,
    setQueuePassModalBooking,
    getDoctorById,
  } = useApp();

  const liveBooking = bookings.find(
    (b) => b.status === 'active' || b.status === 'checked-in' || b.status === 'your-turn'
  );
  const liveDoctor = liveBooking ? getDoctorById(liveBooking.doctorId) : undefined;
  const aheadCount = liveBooking
    ? Math.max(0, liveBooking.yourQueueNum - liveBooking.currentServingNum)
    : 0;
  const queueProgress = liveBooking
    ? liveBooking.status === 'your-turn' || liveBooking.status === 'completed'
      ? 100
      : Math.max(14, Math.min(95, (liveBooking.currentServingNum / liveBooking.yourQueueNum) * 100))
    : 0;

  const takenCount = medicines.filter((m) => m.status === 'taken').length;
  const adherencePct = medicines.length ? Math.round((takenCount / medicines.length) * 100) : 0;
  const lowStockCount = medicines.filter((m) => m.remainingUnits <= 7).length;

  const latestReport = reports[0];
  const flaggedCount = latestReport
    ? latestReport.biomarkers.filter((b) => b.status !== 'optimal').length
    : 0;
  const optimalCount = latestReport
    ? latestReport.biomarkers.filter((b) => b.status === 'optimal').length
    : 0;

  const quickDoctors = doctors
    .slice()
    .sort((a, b) => Number(b.availableNow) - Number(a.availableNow) || a.currentWaiting - b.currentWaiting)
    .slice(0, 4);

  return (
    <div className="animate-fade-up space-y-6">
      {/* Row 1: Hero Live Queue Pass + Compact Bento KPIs */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Live Queue Pass Hero */}
        <div className="xl:col-span-7">
          {liveBooking && liveDoctor ? (
            <div className="bg-grid-soft relative h-full overflow-hidden rounded-[28px] bg-gradient-to-br from-[#0B3B3C] via-[#0F5252] to-[#136966] p-6 text-white shadow-xl shadow-teal-950/12 sm:p-7">
              <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-teal-300/15 blur-2xl" />
              <div className="relative z-10 flex h-full flex-col justify-between gap-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-teal-100 backdrop-blur-xs">
                      <span className="h-2 w-2 animate-pulse-soft rounded-full bg-emerald-300" />
                      {liveBooking.status === 'your-turn'
                        ? 'Called Now · Room 2'
                        : liveBooking.status === 'checked-in'
                        ? 'Checked In · Live Queue'
                        : 'Active Queue Pass'}
                    </span>
                    <div className="mt-4 flex items-center gap-3.5">
                      <div className="rounded-2xl bg-white/12 px-4 py-2 ring-1 ring-white/20 backdrop-blur-xs">
                        <span className="block text-[10px] font-semibold uppercase tracking-wider text-teal-200">
                          Token
                        </span>
                        <span className="font-mono text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">
                          #{liveBooking.token}
                        </span>
                      </div>
                      <div>
                        <h2 className="font-display text-lg font-bold leading-tight sm:text-xl">
                          {liveDoctor.name}
                        </h2>
                        <p className="mt-0.5 text-xs text-teal-100/85 sm:text-sm">
                          {liveDoctor.specialty} ·{' '}
                          {liveBooking.mode === 'video' ? 'Video Consult' : liveDoctor.clinic}
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-teal-200">
                          <Clock className="h-3.5 w-3.5" />
                          {formatReadableDate(liveBooking.date)} at {liveBooking.time}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    {liveBooking.status === 'your-turn' ? (
                      <div className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-400 px-3.5 py-2 text-sm font-bold text-emerald-950 shadow-md">
                        <Sparkles className="h-4 w-4" />
                        Walk in now!
                      </div>
                    ) : (
                      <>
                        <p className="text-xs text-teal-200/85">Estimated wait</p>
                        <p className="font-display text-3xl font-extrabold tabular-nums">
                          ~{liveBooking.estWaitMin}
                          <span className="ml-1 text-base font-medium text-teal-200">min</span>
                        </p>
                        <p className="text-xs text-emerald-300 font-medium">
                          {aheadCount <= 2 ? 'Leave now to arrive on time' : `Save ~28 min vs walk-in`}
                        </p>
                      </>
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                <div>
                  <div className="mb-2 flex items-center justify-between text-xs text-teal-100/90 tabular-nums">
                    <span>
                      Now serving{' '}
                      <strong className="font-mono text-white">
                        #{liveBooking.token.split('-')[0]}-
                        {String(liveBooking.currentServingNum).padStart(2, '0')}
                      </strong>
                    </span>
                    <span>
                      {aheadCount === 0
                        ? 'You are next!'
                        : `${aheadCount} patient${aheadCount > 1 ? 's' : ''} ahead`}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/15">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-teal-300 via-emerald-300 to-emerald-200 transition-all duration-700"
                      style={{ width: `${queueProgress}%` }}
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={() => setQueuePassModalBooking(liveBooking)}
                    className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold text-[#0B3B3C] shadow-sm transition hover:bg-teal-50 cursor-pointer"
                  >
                    <QrCode className="h-4 w-4" />
                    Show QR Pass
                  </button>
                  <button
                    onClick={() => advanceQueue(liveBooking.id)}
                    className="inline-flex items-center gap-2 rounded-2xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/25 cursor-pointer"
                  >
                    <FastForward className="h-4 w-4" />
                    Simulate Next Token
                  </button>
                  <button
                    onClick={() => setActiveView('booking')}
                    className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-teal-200 hover:text-white cursor-pointer"
                  >
                    Manage queue
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-grid-soft flex h-full flex-col justify-between rounded-[28px] bg-gradient-to-br from-[#0B3B3C] to-[#136563] p-7 text-white shadow-xl">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-teal-100">
                  Zero Waiting Rooms
                </span>
                <h2 className="mt-4 font-display text-2xl font-bold">
                  Skip the queue on your next clinic visit.
                </h2>
                <p className="mt-2 max-w-md text-sm text-teal-100/80">
                  Pre-book a low-wait slot with live doctor queue status, get a digital QR token, and
                  arrive right when your name is called.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  onClick={() => setActiveView('booking')}
                  className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-2.5 text-sm font-semibold text-[#0B3B3C] hover:bg-teal-50 transition cursor-pointer"
                >
                  <CalendarClock className="h-4 w-4" />
                  Pre-Book a Slot
                </button>
                <button
                  onClick={() => setActiveView('doctors')}
                  className="inline-flex items-center gap-2 rounded-2xl bg-white/15 px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 hover:bg-white/25 transition cursor-pointer"
                >
                  Browse Doctors
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 2x2 Bento KPI Grid */}
        <div className="grid grid-cols-2 gap-4 xl:col-span-5">
          {/* Medicine Adherence */}
          <button
            onClick={() => setActiveView('medicines')}
            className="group flex flex-col justify-between rounded-[24px] border border-[#E2E9E6] bg-white p-5 text-left shadow-2xs transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md cursor-pointer"
          >
            <div className="flex items-start justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                <Pill className="h-5 w-5" />
              </span>
              <ProgressRing
                value={adherencePct}
                size={46}
                strokeWidth={5}
                progressColor={adherencePct === 100 ? '#10B981' : '#0F5252'}
              >
                <span className="font-mono text-[10px] font-bold text-slate-900 tabular-nums">
                  {adherencePct}%
                </span>
              </ProgressRing>
            </div>
            <div className="mt-4">
              <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                {takenCount}/{medicines.length}
              </p>
              <p className="mt-0.5 text-xs font-medium text-slate-500">Doses taken today</p>
              {lowStockCount > 0 && (
                <p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                  <AlertCircle className="h-3 w-3" />
                  {lowStockCount} low stock
                </p>
              )}
            </div>
          </button>

          {/* Latest Report Score */}
          <button
            onClick={() => setActiveView('reports')}
            className="group flex flex-col justify-between rounded-[24px] border border-[#E2E9E6] bg-white p-5 text-left shadow-2xs transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md cursor-pointer"
          >
            <div className="flex items-start justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
                <FileBarChart2 className="h-5 w-5" />
              </span>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                {latestReport ? `${optimalCount} optimal` : 'No data'}
              </span>
            </div>
            <div className="mt-4">
              <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                {latestReport?.overallScore ?? '—'}
                <span className="ml-0.5 text-sm font-medium text-slate-400">/100</span>
              </p>
              <p className="mt-0.5 text-xs font-medium text-slate-500">Latest health score</p>
              {flaggedCount > 0 && (
                <p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                  {flaggedCount} to watch
                </p>
              )}
            </div>
          </button>

          {/* Available Doctors */}
          <button
            onClick={() => setActiveView('doctors')}
            className="group flex flex-col justify-between rounded-[24px] border border-[#E2E9E6] bg-white p-5 text-left shadow-2xs transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md cursor-pointer"
          >
            <div className="flex items-start justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-50 text-teal-800">
                <CalendarClock className="h-5 w-5" />
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Live
              </span>
            </div>
            <div className="mt-4">
              <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                {doctors.filter((d) => d.availableNow).length}
              </p>
              <p className="mt-0.5 text-xs font-medium text-slate-500">Doctors available now</p>
              <p className="mt-1.5 text-[11px] font-medium text-teal-700">Avg wait ~8 min →</p>
            </div>
          </button>

          {/* Prescription Vault */}
          <button
            onClick={() => setActiveView('prescriptions')}
            className="group flex flex-col justify-between rounded-[24px] border border-[#E2E9E6] bg-white p-5 text-left shadow-2xs transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md cursor-pointer"
          >
            <div className="flex items-start justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                <ClipboardList className="h-5 w-5" />
              </span>
              <ShieldCheck className="h-4.5 w-4.5 text-emerald-600" />
            </div>
            <div className="mt-4">
              <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                {prescriptions.length}
              </p>
              <p className="mt-0.5 text-xs font-medium text-slate-500">Stored prescriptions</p>
              <p className="mt-1.5 text-[11px] font-medium text-slate-400">Encrypted & synced</p>
            </div>
          </button>
        </div>
      </div>

      {/* Row 2: Today's Medicines Checklist + Latest Report Insight */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Today's Medications Quick Check */}
        <section className="rounded-[26px] border border-[#E2E9E6] bg-white p-5 shadow-2xs sm:p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Today’s Medicine Intake
              </h3>
              <p className="text-xs text-slate-500">Tap to mark doses as taken right from here</p>
            </div>
            <button
              onClick={() => setActiveView('medicines')}
              className="inline-flex items-center gap-1 rounded-xl bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100 transition cursor-pointer"
            >
              Full schedule
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 space-y-2.5">
            {medicines.slice(0, 5).map((med) => {
              const isTaken = med.status === 'taken';
              const isLow = med.remainingUnits <= 7;
              return (
                <div
                  key={med.id}
                  className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition ${
                    isTaken
                      ? 'border-emerald-100 bg-emerald-50/45'
                      : 'border-slate-100 bg-[#F9FBFA] hover:border-teal-200'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      onClick={() => setMedicineStatus(med.id, isTaken ? 'pending' : 'taken')}
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition cursor-pointer ${
                        isTaken
                          ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/25'
                          : 'border-2 border-slate-300 bg-white text-transparent hover:border-teal-500'
                      }`}
                      aria-label={isTaken ? `Undo ${med.name}` : `Mark ${med.name} as taken`}
                    >
                      <Check className="h-4.5 w-4.5" strokeWidth={2.8} />
                    </button>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p
                          className={`truncate text-sm font-semibold ${
                            isTaken ? 'text-slate-500 line-through' : 'text-slate-900'
                          }`}
                        >
                          {med.name}
                        </p>
                        {isLow && (
                          <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                            {med.remainingUnits} left
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-slate-500">
                        {med.dosage} · {med.instruction}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
                      {med.scheduledTime}
                    </p>
                    <p
                      className={`text-[10px] font-medium ${
                        isTaken ? 'text-emerald-700' : 'text-amber-600'
                      }`}
                    >
                      {isTaken ? `Taken ${med.lastActionAt ?? ''}` : med.timeOfDay}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Latest Health Report Snapshot */}
        <section className="flex flex-col justify-between rounded-[26px] border border-[#E2E9E6] bg-white p-5 shadow-2xs sm:p-6 lg:col-span-5">
          {latestReport ? (
            <>
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-sky-700">
                      Latest Analysis
                    </span>
                    <h3 className="mt-2 font-display text-base font-bold text-slate-900">
                      {latestReport.title}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {latestReport.labName} · {formatLongDate(latestReport.date)}
                    </p>
                  </div>
                  <ProgressRing
                    value={latestReport.overallScore}
                    size={62}
                    strokeWidth={6}
                    progressColor="#0F5252"
                  >
                    <span className="font-display text-base font-extrabold text-slate-900 tabular-nums">
                      {latestReport.overallScore}
                    </span>
                  </ProgressRing>
                </div>

                <p className="mt-4 rounded-2xl bg-[#F4F8F7] p-3.5 text-xs leading-relaxed text-slate-600">
                  {latestReport.summaryHeadline}. {latestReport.biomarkers.length} biomarkers
                  analyzed into plain English.
                </p>

                <div className="mt-4 space-y-2.5">
                  {latestReport.biomarkers
                    .filter((b) => b.status !== 'optimal')
                    .slice(0, 3)
                    .map((bm) => {
                      const pct = Math.max(
                        4,
                        Math.min(96, ((bm.value - bm.scaleMin) / (bm.scaleMax - bm.scaleMin)) * 100)
                      );
                      const isAttention = bm.status === 'attention';
                      return (
                        <div key={bm.id} className="rounded-xl border border-slate-100 p-3">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-800">{bm.name}</span>
                            <span
                              className={`font-mono font-semibold tabular-nums ${
                                isAttention ? 'text-rose-600' : 'text-amber-700'
                              }`}
                            >
                              {bm.value} {bm.unit}
                            </span>
                          </div>
                          <div className="relative mt-2 h-1.5 w-full rounded-full bg-slate-100">
                            <div
                              className="absolute top-0 h-full rounded-full bg-emerald-200"
                              style={{
                                left: `${((bm.refMin - bm.scaleMin) / (bm.scaleMax - bm.scaleMin)) * 100}%`,
                                width: `${((bm.refMax - bm.refMin) / (bm.scaleMax - bm.scaleMin)) * 100}%`,
                              }}
                            />
                            <span
                              className={`absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white ${
                                isAttention ? 'bg-rose-500' : 'bg-amber-500'
                              }`}
                              style={{ left: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2.5">
                <button
                  onClick={() => setActiveView('reports')}
                  className="flex-1 rounded-2xl bg-[#0F5252] px-4 py-2.5 text-center text-xs font-semibold text-white hover:bg-[#0B3B3C] transition cursor-pointer"
                >
                  Open Report Analyzer
                </button>
                {latestReport.recommendedDoctorId && (
                  <button
                    onClick={() => startBookingForDoctor(latestReport.recommendedDoctorId!)}
                    className="rounded-2xl border border-teal-200 bg-teal-50 px-3.5 py-2.5 text-xs font-semibold text-teal-900 hover:bg-teal-100 transition cursor-pointer"
                  >
                    Book Review
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="py-12 text-center text-sm text-slate-400">No reports analyzed yet.</div>
          )}
        </section>
      </div>

      {/* Row 3: Available Doctors Near You */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Doctors With Shortest Queues Right Now
            </h3>
            <p className="text-xs text-slate-500">Live waiting counts updated from clinics</p>
          </div>
          <button
            onClick={() => setActiveView('doctors')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-teal-800 hover:text-teal-600 cursor-pointer"
          >
            View all {doctors.length} doctors
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {quickDoctors.map((doc) => {
            const waitTone =
              doc.currentWaiting <= 2
                ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                : 'bg-amber-50 text-amber-800 border-amber-100';
            return (
              <div
                key={doc.id}
                onClick={() => setSelectedDoctorId(doc.id)}
                className="group flex flex-col justify-between rounded-[24px] border border-[#E2E9E6] bg-white p-4 shadow-2xs transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md cursor-pointer"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <DoctorAvatar doctor={doc} size="md" />
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold tabular-nums ${waitTone}`}
                    >
                      <Clock className="h-3 w-3" />
                      {doc.currentWaiting} waiting
                    </span>
                  </div>
                  <h4 className="mt-3 font-display text-sm font-bold text-slate-900 group-hover:text-teal-800 transition">
                    {doc.name}
                  </h4>
                  <p className="text-xs font-medium text-teal-700">{doc.specialty}</p>
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-500 truncate">
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span className="truncate">
                      {doc.area} · {doc.distanceKm} km
                    </span>
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-800 tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {doc.rating}
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="font-semibold text-slate-700 tabular-nums">
                      {formatCurrency(doc.fee)}
                    </span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      startBookingForDoctor(doc.id, doc.slots[0]?.time);
                    }}
                    className="inline-flex items-center gap-1 rounded-xl bg-teal-50 px-2.5 py-1 text-[11px] font-semibold text-teal-900 hover:bg-[#0F5252] hover:text-white transition cursor-pointer"
                  >
                    {doc.modes.includes('video') && <Video className="h-3 w-3" />}
                    Book
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Row 4: Recent Stored Prescriptions */}
      <section className="rounded-[26px] border border-[#E2E9E6] bg-white p-5 shadow-2xs sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Recent Stored Prescriptions
            </h3>
            <p className="text-xs text-slate-500">Quick access to active digital Rx cards</p>
          </div>
          <button
            onClick={() => setActiveView('prescriptions')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-teal-800 hover:text-teal-600 cursor-pointer"
          >
            Open vault
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {prescriptions.slice(0, 3).map((rx) => (
            <button
              key={rx.id}
              onClick={() => setActiveView('prescriptions')}
              className="rounded-2xl border border-slate-100 bg-[#F9FBFA] p-4 text-left transition hover:border-teal-200 hover:bg-teal-50/40 cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-slate-500">
                  {rx.rxNumber}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    rx.status === 'active'
                      ? 'bg-emerald-50 text-emerald-700'
                      : rx.status === 'refill-soon'
                      ? 'bg-amber-50 text-amber-800'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {rx.status === 'refill-soon'
                    ? 'Refill soon'
                    : rx.status === 'active'
                    ? 'Active'
                    : 'Completed'}
                </span>
              </div>
              <p className="mt-2 truncate font-display text-sm font-bold text-slate-900">
                {rx.diagnosis}
              </p>
              <p className="mt-0.5 truncate text-xs text-slate-500">
                {rx.doctorName} · {rx.medicines.length} medicines
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
