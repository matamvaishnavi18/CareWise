import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  FastForward,
  FileText,
  MapPin,
  QrCode,
  Sparkles,
  Video,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { HOURLY_WAIT_DATA } from '../../data/seedData';
import type { ConsultMode, DoctorSlot } from '../../types';
import {
  formatCurrency,
  formatReadableDate,
  getLocalIsoDate,
  getRelativeDayChip,
} from '../../utils/storage';
import { DoctorAvatar } from '../ui/DoctorAvatar';

const REASON_TAGS = [
  'Routine Checkup',
  'Follow-up',
  'Lab Report Review',
  'Fever / Cold',
  'Skin / Allergy',
  'Pain / Fatigue',
  'Prescription Refill',
];

export const BookingView: React.FC = () => {
  const {
    doctors,
    bookings,
    reports,
    bookingPreselect,
    clearBookingPreselect,
    createBooking,
    advanceQueue,
    checkInBooking,
    cancelBooking,
    setQueuePassModalBooking,
    getDoctorById,
  } = useApp();

  const [tab, setTab] = useState<'book' | 'queue'>('book');
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>(
    () => bookingPreselect?.doctorId ?? doctors[0].id
  );
  const [selectedDate, setSelectedDate] = useState<string>(getLocalIsoDate(0));
  const [selectedMode, setSelectedMode] = useState<ConsultMode>(() => {
    const doc = doctors.find((d) => d.id === (bookingPreselect?.doctorId ?? doctors[0].id)) ?? doctors[0];
    return doc.modes.includes('in-clinic') ? 'in-clinic' : doc.modes[0];
  });
  const [selectedSlotId, setSelectedSlotId] = useState<string>(() => {
    const doc = doctors.find((d) => d.id === (bookingPreselect?.doctorId ?? doctors[0].id)) ?? doctors[0];
    const match = bookingPreselect?.time
      ? doc.slots.find((s) => s.time === bookingPreselect.time)
      : doc.slots[0];
    return (match ?? doc.slots[0])?.id ?? '';
  });
  const [selectedReasons, setSelectedReasons] = useState<string[]>(['Follow-up']);
  const [notes, setNotes] = useState('');
  const [attachedReportId, setAttachedReportId] = useState<string>('');

  const doctor = useMemo(
    () => doctors.find((d) => d.id === selectedDoctorId) ?? doctors[0],
    [doctors, selectedDoctorId]
  );

  const selectedSlot = useMemo<DoctorSlot | null>(
    () => doctor.slots.find((s) => s.id === selectedSlotId) ?? doctor.slots[0] ?? null,
    [doctor, selectedSlotId]
  );

  const effectiveMode: ConsultMode = doctor.modes.includes(selectedMode)
    ? selectedMode
    : doctor.modes[0];

  // Clear one-shot preselection after consuming on mount
  useEffect(() => {
    if (bookingPreselect) {
      clearBookingPreselect();
    }
  }, [bookingPreselect, clearBookingPreselect]);

  const handleSelectDoctor = (docId: string) => {
    setSelectedDoctorId(docId);
    const nextDoc = doctors.find((d) => d.id === docId);
    if (nextDoc) {
      setSelectedSlotId(nextDoc.slots[0]?.id ?? '');
      if (!nextDoc.modes.includes(selectedMode)) {
        setSelectedMode(nextDoc.modes[0]);
      }
    }
  };

  const dayChips = useMemo(() => Array.from({ length: 7 }, (_, i) => getRelativeDayChip(i)), []);

  const groupedSlots = useMemo(() => {
    const groups: Record<'Morning' | 'Afternoon' | 'Evening', DoctorSlot[]> = {
      Morning: [],
      Afternoon: [],
      Evening: [],
    };
    doctor.slots.forEach((s) => groups[s.period].push(s));
    return groups;
  }, [doctor]);

  const activeBookings = bookings.filter(
    (b) => b.status === 'active' || b.status === 'checked-in' || b.status === 'your-turn'
  );
  const pastBookings = bookings.filter(
    (b) => b.status === 'completed' || b.status === 'cancelled'
  );

  const toggleReason = (tag: string) => {
    setSelectedReasons((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleConfirm = () => {
    if (!selectedSlot) return;
    const report = reports.find((r) => r.id === attachedReportId);
    createBooking({
      doctorId: doctor.id,
      date: selectedDate,
      time: selectedSlot.time,
      mode: effectiveMode,
      estWaitMin: selectedSlot.estWaitMin,
      reasonTags: selectedReasons,
      notes,
      attachedRecordName: report?.fileName,
    });
    setNotes('');
    setTab('queue');
  };

  return (
    <div className="animate-fade-up space-y-6">
      {/* Sub-navigation tabs */}
      <div className="inline-flex rounded-2xl border border-[#E2E9E6] bg-white p-1.5 shadow-2xs">
        <button
          onClick={() => setTab('book')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
            tab === 'book'
              ? 'bg-[#0F5252] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Calendar className="h-3.5 w-3.5" />
          Pre-Book a Slot
        </button>
        <button
          onClick={() => setTab('queue')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
            tab === 'queue'
              ? 'bg-[#0F5252] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Clock className="h-3.5 w-3.5" />
          My Live Queue
          {activeBookings.length > 0 && (
            <span
              className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                tab === 'queue' ? 'bg-teal-300 text-teal-950' : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {activeBookings.length}
            </span>
          )}
        </button>
      </div>

      {tab === 'book' ? (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Left Builder Panel */}
          <div className="space-y-5 xl:col-span-8">
            {/* Step 1: Doctor selector */}
            <section className="rounded-[26px] border border-[#E2E9E6] bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold text-slate-900">
                  1. Choose Doctor
                </h2>
                <span className="text-[11px] font-medium text-emerald-700">
                  Sorted by live wait availability
                </span>
              </div>
              <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
                {doctors.map((d) => {
                  const active = d.id === doctor.id;
                  return (
                    <button
                      key={d.id}
                      onClick={() => handleSelectDoctor(d.id)}
                      className={`flex w-48 shrink-0 flex-col rounded-2xl border p-3 text-left transition cursor-pointer ${
                        active
                          ? 'border-[#0F5252] bg-teal-50/60 ring-2 ring-[#0F5252]/15'
                          : 'border-[#E2E9E6] bg-[#FAFBFB] hover:border-teal-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <DoctorAvatar doctor={d} size="sm" />
                        <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-700 ring-1 ring-slate-200 tabular-nums">
                          {d.currentWaiting} ahead
                        </span>
                      </div>
                      <p className="mt-2.5 truncate font-display text-xs font-bold text-slate-900">
                        {d.name}
                      </p>
                      <p className="truncate text-[11px] font-medium text-teal-700">
                        {d.specialty}
                      </p>
                      <p className="mt-1 text-[11px] font-semibold text-slate-600 tabular-nums">
                        {formatCurrency(d.fee)} · {d.area}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 2: Date & Consultation Mode */}
            <section className="rounded-[26px] border border-[#E2E9E6] bg-white p-5 shadow-2xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-sm font-bold text-slate-900">
                  2. Pick Date & Visit Mode
                </h2>
                <div className="inline-flex rounded-xl border border-[#E2E9E6] bg-[#F4F7F6] p-1">
                  {doctor.modes.includes('in-clinic') && (
                    <button
                      onClick={() => setSelectedMode('in-clinic')}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        selectedMode === 'in-clinic' && effectiveMode === 'in-clinic'
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      <Building2 className="h-3.5 w-3.5" /> In-Clinic
                    </button>
                  )}
                  {doctor.modes.includes('video') && (
                    <button
                      onClick={() => setSelectedMode('video')}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        effectiveMode === 'video'
                          ? 'bg-white text-sky-700 shadow-2xs'
                          : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      <Video className="h-3.5 w-3.5" /> Video Consult
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                {dayChips.map((day) => {
                  const active = selectedDate === day.iso;
                  return (
                    <button
                      key={day.iso}
                      onClick={() => setSelectedDate(day.iso)}
                      className={`flex flex-col items-center rounded-2xl border py-3 transition cursor-pointer ${
                        active
                          ? 'border-[#0F5252] bg-[#0F5252] text-white shadow-sm'
                          : 'border-[#E2E9E6] bg-[#FAFBFB] text-slate-700 hover:border-teal-300'
                      }`}
                    >
                      <span
                        className={`text-[10px] font-semibold uppercase ${
                          active ? 'text-teal-200' : 'text-slate-400'
                        }`}
                      >
                        {day.dayName}
                      </span>
                      <span className="mt-0.5 font-display text-lg font-bold tabular-nums">
                        {day.dayNum}
                      </span>
                      <span
                        className={`text-[10px] ${active ? 'text-teal-100' : 'text-slate-400'}`}
                      >
                        {day.monthShort}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 3: Time Slots with Queue Wait Levels */}
            <section className="rounded-[26px] border border-[#E2E9E6] bg-white p-5 shadow-2xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold text-slate-900">
                  3. Select Low-Wait Time Slot
                </h2>
                <div className="flex items-center gap-3 text-[11px] font-medium text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" /> Low wait
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-amber-400" /> Moderate
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-rose-500" /> Busy
                  </span>
                </div>
              </div>

              {(['Morning', 'Afternoon', 'Evening'] as const).map((period) => {
                const items = groupedSlots[period];
                if (items.length === 0) return null;
                return (
                  <div key={period}>
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      {period}
                    </p>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {items.map((slot) => {
                        const active = selectedSlot?.id === slot.id;
                        const dot =
                          slot.queueLevel === 'low'
                            ? 'bg-emerald-500'
                            : slot.queueLevel === 'moderate'
                            ? 'bg-amber-400'
                            : 'bg-rose-500';
                        return (
                          <button
                            key={slot.id}
                            onClick={() => setSelectedSlotId(slot.id)}
                            className={`flex flex-col items-start rounded-2xl border p-3 text-left transition cursor-pointer ${
                              active
                                ? 'border-[#0F5252] bg-[#0F5252] text-white shadow-md shadow-teal-900/15'
                                : 'border-[#E2E9E6] bg-[#FAFBFB] text-slate-800 hover:border-teal-300'
                            }`}
                          >
                            <div className="flex w-full items-center justify-between">
                              <span className="font-mono text-xs font-bold tabular-nums">
                                {slot.time}
                              </span>
                              <span
                                className={`h-2 w-2 rounded-full ${
                                  active ? 'bg-teal-300' : dot
                                }`}
                              />
                            </div>
                            <span
                              className={`mt-1 text-[11px] ${
                                active ? 'text-teal-100' : 'text-slate-500'
                              }`}
                            >
                              ~{slot.estWaitMin} min wait · {slot.spotsLeft} left
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {/* Hourly Congestion Forecast Chart */}
              <div className="mt-4 rounded-2xl border border-slate-100 bg-[#F7FAF9] p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    Typical Clinic Wait Forecast (Minutes)
                  </span>
                  <span className="text-[11px] text-emerald-700 font-medium">
                    Best hours: 1–3 PM & after 7 PM
                  </span>
                </div>
                <div className="h-32 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={HOURLY_WAIT_DATA} margin={{ top: 6, right: 0, left: 0, bottom: 0 }}>
                      <XAxis
                        dataKey="hour"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 10, fill: '#64748B' }}
                      />
                      <Tooltip
                        cursor={{ fill: 'rgba(15,82,82,0.06)' }}
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #E2E9E6',
                          fontSize: '12px',
                        }}
                        formatter={(val) => [`~${val} min wait`, 'Queue Forecast']}
                      />
                      <Bar dataKey="wait" radius={[6, 6, 4, 4]}>
                        {HOURLY_WAIT_DATA.map((entry, idx) => (
                          <Cell
                            key={idx}
                            fill={
                              entry.wait <= 10
                                ? '#10B981'
                                : entry.wait <= 16
                                ? '#F59E0B'
                                : '#FB7185'
                            }
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>

            {/* Step 4: Reason & Notes */}
            <section className="rounded-[26px] border border-[#E2E9E6] bg-white p-5 shadow-2xs space-y-4">
              <h2 className="font-display text-sm font-bold text-slate-900">
                4. Visit Notes & Attach Health Report (Optional)
              </h2>
              <div className="flex flex-wrap gap-2">
                {REASON_TAGS.map((tag) => {
                  const active = selectedReasons.includes(tag);
                  return (
                    <button
                      key={tag}
                      onClick={() => toggleReason(tag)}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        active
                          ? 'bg-teal-100 text-teal-900 ring-1 ring-teal-300'
                          : 'bg-[#F0F4F3] text-slate-600 hover:bg-slate-200/70'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  placeholder="Share symptoms or questions for your doctor..."
                  className="w-full rounded-2xl border border-[#DCE6E3] bg-[#F8FBFA] p-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none"
                />
                <div className="flex flex-col justify-between rounded-2xl border border-[#DCE6E3] bg-[#F8FBFA] p-3">
                  <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                    <FileText className="h-3.5 w-3.5 text-teal-700" />
                    Attach report for doctor review
                  </label>
                  <select
                    value={attachedReportId}
                    onChange={(e) => setAttachedReportId(e.target.value)}
                    className="mt-2 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-700 focus:outline-none"
                  >
                    <option value="">None attached</option>
                    {reports.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.title} ({r.date})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>
          </div>

          {/* Right Sticky Summary Pass Preview */}
          <div className="xl:col-span-4">
            <div className="sticky top-24 overflow-hidden rounded-[28px] border border-[#DCE6E3] bg-white shadow-lg shadow-teal-950/6">
              <div className="bg-grid-soft bg-gradient-to-br from-[#0B3B3C] to-[#136563] p-5 text-white">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-teal-100">
                  Booking Summary
                </span>
                <div className="mt-4 flex items-center gap-3">
                  <DoctorAvatar doctor={doctor} size="md" showStatusDot={false} />
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-base font-bold">{doctor.name}</h3>
                    <p className="text-xs text-teal-200">{doctor.specialty}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4 p-5">
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Date & Slot</span>
                    <span className="font-semibold text-slate-900">
                      {formatReadableDate(selectedDate)} · {selectedSlot?.time ?? '—'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Visit Mode</span>
                    <span className="font-semibold capitalize text-slate-900">
                      {effectiveMode === 'video' ? 'HD Video Consult' : 'In-Clinic Visit'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Location</span>
                    <span className="max-w-[180px] truncate font-medium text-slate-700">
                      {effectiveMode === 'video' ? 'PulseSlot Link' : doctor.clinic}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Predicted Wait</span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700 tabular-nums">
                      ~{selectedSlot?.estWaitMin ?? 8} min
                    </span>
                  </div>
                </div>

                <div className="border-t border-dashed border-slate-200 pt-3.5">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Consultation Fee</span>
                    <span className="tabular-nums">{formatCurrency(doctor.fee)}</span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
                    <span>Queue Pass Fee</span>
                    <span className="font-semibold text-emerald-700">Free</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="font-display text-sm font-bold text-slate-900">Total</span>
                    <span className="font-display text-xl font-extrabold text-slate-900 tabular-nums">
                      {formatCurrency(doctor.fee)}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleConfirm}
                  disabled={!selectedSlot}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0F5252] px-5 py-3.5 text-sm font-semibold text-white shadow-md shadow-teal-900/15 hover:bg-[#0B3B3C] disabled:opacity-50 transition cursor-pointer"
                >
                  <QrCode className="h-4.5 w-4.5" />
                  Confirm & Get Queue Token
                </button>
                <p className="text-center text-[11px] text-slate-400">
                  Pay at clinic or after consult · Cancel anytime for free
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* My Live Queue & Visit History */
        <div className="space-y-6">
          <section className="space-y-4">
            <h2 className="font-display text-base font-bold text-slate-900">
              Active Queue Tokens ({activeBookings.length})
            </h2>

            {activeBookings.length === 0 ? (
              <div className="rounded-[26px] border border-dashed border-slate-300 bg-white py-14 text-center">
                <p className="font-display text-base font-bold text-slate-800">
                  No active slots right now
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Pre-book a low-wait slot to get a live digital queue token.
                </p>
                <button
                  onClick={() => setTab('book')}
                  className="mt-4 rounded-2xl bg-[#0F5252] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0B3B3C] cursor-pointer"
                >
                  Book a Slot
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {activeBookings.map((bk) => {
                  const doc = getDoctorById(bk.doctorId);
                  const ahead = Math.max(0, bk.yourQueueNum - bk.currentServingNum);
                  const pct =
                    bk.status === 'your-turn'
                      ? 100
                      : Math.max(12, Math.min(95, (bk.currentServingNum / bk.yourQueueNum) * 100));

                  return (
                    <div
                      key={bk.id}
                      className="overflow-hidden rounded-[26px] border border-[#E2E9E6] bg-white shadow-2xs"
                    >
                      <div className="bg-grid-soft bg-gradient-to-br from-[#0B3B3C] to-[#136563] p-5 text-white">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-teal-200">
                              Token Number
                            </span>
                            <p className="font-mono text-4xl font-bold tracking-tight tabular-nums">
                              #{bk.token}
                            </p>
                          </div>
                          {bk.status === 'your-turn' ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400 px-3 py-1 text-xs font-bold text-emerald-950">
                              <Sparkles className="h-3.5 w-3.5" /> Your Turn!
                            </span>
                          ) : bk.status === 'checked-in' ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-teal-300 px-3 py-1 text-xs font-bold text-teal-950">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Checked In
                            </span>
                          ) : (
                            <div className="text-right">
                              <p className="text-[11px] text-teal-200">Est. wait</p>
                              <p className="font-display text-2xl font-bold tabular-nums">
                                ~{bk.estWaitMin} min
                              </p>
                            </div>
                          )}
                        </div>
                        <div className="mt-4">
                          <div className="mb-1 flex justify-between text-[11px] text-teal-100 tabular-nums">
                            <span>
                              Serving #{bk.token.split('-')[0]}-
                              {String(bk.currentServingNum).padStart(2, '0')}
                            </span>
                            <span>{ahead === 0 ? 'Called!' : `${ahead} ahead`}</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-teal-300 to-emerald-300 transition-all duration-700"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="p-5 space-y-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-display text-base font-bold text-slate-900">
                              {doc?.name}
                            </h3>
                            <p className="text-xs font-semibold text-teal-700">{doc?.specialty}</p>
                            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                              <MapPin className="h-3.5 w-3.5 shrink-0" />
                              {bk.mode === 'video' ? 'PulseSlot Video Room' : doc?.clinic}
                            </p>
                          </div>
                          <div className="text-right text-xs">
                            <p className="font-semibold text-slate-900">
                              {formatReadableDate(bk.date)}
                            </p>
                            <p className="font-mono text-slate-500">{bk.time}</p>
                          </div>
                        </div>

                        {bk.reasonTags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {bk.reasonTags.map((t) => (
                              <span
                                key={t}
                                className="rounded-full bg-[#F0F4F3] px-2.5 py-0.5 text-[10px] font-semibold text-slate-600"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            onClick={() => setQueuePassModalBooking(bk)}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[#0F5252] px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-[#0B3B3C] transition cursor-pointer"
                          >
                            <QrCode className="h-3.5 w-3.5" /> QR Pass
                          </button>
                          <button
                            onClick={() => checkInBooking(bk.id)}
                            disabled={bk.status === 'checked-in' || bk.status === 'your-turn'}
                            className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[#DCE6E3] px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition cursor-pointer"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Check In
                          </button>
                          <button
                            onClick={() => advanceQueue(bk.id)}
                            className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-teal-200 bg-teal-50 px-3.5 py-2.5 text-xs font-semibold text-teal-900 hover:bg-teal-100 transition cursor-pointer"
                          >
                            <FastForward className="h-3.5 w-3.5" /> Next
                          </button>
                          <button
                            onClick={() => cancelBooking(bk.id)}
                            className="inline-flex items-center justify-center rounded-2xl border border-rose-100 bg-rose-50 px-3 py-2.5 text-rose-600 hover:bg-rose-100 transition cursor-pointer"
                            aria-label="Cancel slot"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Past / Cancelled Visits */}
          {pastBookings.length > 0 && (
            <section className="rounded-[26px] border border-[#E2E9E6] bg-white p-5 shadow-2xs">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Past & Cancelled Visits
              </h3>
              <div className="mt-3 divide-y divide-slate-100">
                {pastBookings.map((bk) => {
                  const doc = getDoctorById(bk.doctorId);
                  return (
                    <div
                      key={bk.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-slate-800">
                          {doc?.name} ·{' '}
                          <span className="font-mono text-slate-400">#{bk.token}</span>
                        </p>
                        <p className="text-slate-500">
                          {formatReadableDate(bk.date)} at {bk.time} · {doc?.specialty}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold capitalize ${
                          bk.status === 'completed'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {bk.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
