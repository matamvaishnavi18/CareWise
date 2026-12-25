import React, { useEffect, useMemo, useState } from 'react';
import {
  Ban,
  Calendar,
  CheckCircle2,
  Mail,
  MapPin,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { DoctorSlot } from '../../types';
import {
  formatReadableDate,
  getLocalIsoDate,
  getRelativeDayChip,
} from '../../utils/storage';
import { DoctorAvatar } from '../ui/DoctorAvatar';

const CROWD_LABEL: Record<DoctorSlot['queueLevel'], { text: string; dot: string; badge: string }> = {
  low: {
    text: 'Low',
    dot: 'bg-emerald-500',
    badge: 'bg-emerald-50 text-emerald-700',
  },
  moderate: {
    text: 'Moderate',
    dot: 'bg-amber-400',
    badge: 'bg-amber-50 text-amber-800',
  },
  busy: {
    text: 'Busy',
    dot: 'bg-rose-500',
    badge: 'bg-rose-50 text-rose-700',
  },
};

export const BookingView: React.FC = () => {
  const {
    doctors,
    bookings,
    currentUser,
    isBookingRestricted,
    missedAppointmentsCount,
    bookingPreselect,
    clearBookingPreselect,
    createBooking,
    cancelBooking,
    setOtpModalBooking,
    getDoctorById,
  } = useApp();

  const [selectedDoctorId, setSelectedDoctorId] = useState<string>(
    () => bookingPreselect?.doctorId ?? doctors[0].id
  );
  const [selectedDate, setSelectedDate] = useState<string>(getLocalIsoDate(0));
  const [selectedSlotId, setSelectedSlotId] = useState<string>(
    () => doctors[0].slots[0]?.id ?? ''
  );

  // Sync preselection from Find Doctors
  useEffect(() => {
    if (!bookingPreselect) return;
    if (bookingPreselect.doctorId) {
      const nextDoc = doctors.find((d) => d.id === bookingPreselect.doctorId);
      if (nextDoc) {
        setSelectedDoctorId(nextDoc.id);
        const matchSlot = bookingPreselect.time
          ? nextDoc.slots.find((s) => s.time === bookingPreselect.time)
          : nextDoc.slots[0];
        setSelectedSlotId((matchSlot ?? nextDoc.slots[0])?.id ?? '');
      }
    }
    clearBookingPreselect();
  }, [bookingPreselect, clearBookingPreselect, doctors]);

  const doctor = useMemo(
    () => doctors.find((d) => d.id === selectedDoctorId) ?? doctors[0],
    [doctors, selectedDoctorId]
  );

  const selectedSlot = useMemo<DoctorSlot | null>(
    () => doctor.slots.find((s) => s.id === selectedSlotId) ?? doctor.slots[0] ?? null,
    [doctor, selectedSlotId]
  );

  const handleSelectDoctor = (docId: string) => {
    setSelectedDoctorId(docId);
    const nextDoc = doctors.find((d) => d.id === docId);
    if (nextDoc) {
      setSelectedSlotId(nextDoc.slots[0]?.id ?? '');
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

  const handleConfirm = () => {
    if (!selectedSlot || isBookingRestricted) return;
    createBooking({
      doctorId: doctor.id,
      date: selectedDate,
      time: selectedSlot.time,
      crowdLevel: selectedSlot.queueLevel,
    });
  };

  return (
    <div className="animate-fade-up space-y-6">
      {isBookingRestricted && (
        <div className="flex items-start gap-3 rounded-[24px] border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
          <Ban className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="font-display text-sm font-bold text-rose-900">
              Slot Booking Locked
            </p>
            <p className="mt-0.5">
              You have {missedAppointmentsCount} missed appointments (maximum allowed is 5). New
              bookings are restricted — please contact the hospital desk for assistance.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left Booking Studio */}
        <div className="space-y-5 xl:col-span-8">
          {/* Step 1: Doctor Selector */}
          <section className="rounded-[26px] border border-[#E2E9E6] bg-white p-5 shadow-2xs">
            <h3 className="font-display text-sm font-bold text-slate-900">1. Choose Doctor</h3>
            <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
              {doctors.map((d) => {
                const active = d.id === doctor.id;
                return (
                  <button
                    key={d.id}
                    onClick={() => handleSelectDoctor(d.id)}
                    className={`flex w-44 shrink-0 flex-col rounded-2xl border p-3 text-left transition cursor-pointer ${
                      active
                        ? 'border-[#0F5252] bg-teal-50/60 ring-2 ring-[#0F5252]/15'
                        : 'border-[#E2E9E6] bg-[#FAFBFB] hover:border-teal-300'
                    }`}
                  >
                    <DoctorAvatar doctor={d} size="sm" />
                    <p className="mt-2.5 truncate font-display text-xs font-bold text-slate-900">
                      {d.name}
                    </p>
                    <p className="truncate text-[11px] font-medium text-teal-700">{d.specialty}</p>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500">{d.area}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 2: Date Picker (In-clinic only, no video) */}
          <section className="rounded-[26px] border border-[#E2E9E6] bg-white p-5 shadow-2xs space-y-3">
            <h3 className="font-display text-sm font-bold text-slate-900">2. Select Date</h3>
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

          {/* Step 3: Select Time Slot (Crowd level: Low / Moderate / Busy — NO wait time) */}
          <section className="rounded-[26px] border border-[#E2E9E6] bg-white p-5 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-slate-900">
                3. Select Time Slot
              </h3>
              <div className="flex items-center gap-3 text-[11px] font-medium text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" /> Low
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
                      const crowd = CROWD_LABEL[slot.queueLevel];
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
                                active ? 'bg-teal-300' : crowd.dot
                              }`}
                            />
                          </div>
                          <span
                            className={`mt-1.5 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              active ? 'bg-white/20 text-teal-100' : crowd.badge
                            }`}
                          >
                            Crowd: {crowd.text}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </section>
        </div>

        {/* Right Summary Card (NO payment details, NO QR, sends OTP to registered mail) */}
        <div className="xl:col-span-4">
          <div className="sticky top-24 overflow-hidden rounded-[28px] border border-[#DCE6E3] bg-white shadow-lg shadow-teal-950/6">
            <div className="bg-grid-soft bg-gradient-to-br from-[#0B3B3C] to-[#136563] p-5 text-white">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-teal-100">
                Appointment Summary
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
                  <span className="text-slate-500">Hospital / Clinic</span>
                  <span className="max-w-[180px] truncate font-medium text-slate-700">
                    {doctor.clinic}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Crowd Level</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      selectedSlot ? CROWD_LABEL[selectedSlot.queueLevel].badge : 'bg-slate-100'
                    }`}
                  >
                    {selectedSlot ? CROWD_LABEL[selectedSlot.queueLevel].text : '—'}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-teal-100 bg-teal-50/70 p-3 text-[11px] text-teal-900">
                <p className="flex items-center gap-1.5 font-semibold">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-teal-700" />
                  OTP Verification on Confirmation
                </p>
                <p className="mt-1 text-teal-800/85">
                  A 6-digit OTP will be sent to{' '}
                  <strong className="break-all">
                    {currentUser?.email || 'your registered email'}
                  </strong>{' '}
                  to show at the hospital desk.
                </p>
              </div>

              <button
                onClick={handleConfirm}
                disabled={!selectedSlot || isBookingRestricted}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0F5252] px-5 py-3.5 text-sm font-semibold text-white shadow-md shadow-teal-900/15 hover:bg-[#0B3B3C] disabled:opacity-50 transition cursor-pointer"
              >
                <ShieldCheck className="h-4.5 w-4.5" />
                {isBookingRestricted ? 'Booking Restricted' : 'Confirm Slot & Send OTP'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Active Booked Slots & OTP Verification Cards */}
      {activeBookings.length > 0 && (
        <section className="space-y-3">
          <h3 className="font-display text-sm font-bold text-slate-900">
            Your Booked Appointments ({activeBookings.length})
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {activeBookings.map((bk) => {
              const doc = getDoctorById(bk.doctorId);
              const verified = bk.otpVerified || bk.status === 'checked-in';
              return (
                <div
                  key={bk.id}
                  className="flex flex-col justify-between gap-4 rounded-[24px] border border-[#E2E9E6] bg-white p-5 shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-display text-base font-bold text-slate-900">
                        {doc?.name}
                      </p>
                      <p className="text-xs font-semibold text-teal-700">{doc?.specialty}</p>
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
                        <Calendar className="h-3.5 w-3.5 shrink-0" />
                        {formatReadableDate(bk.date)} · {bk.time}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        {doc?.clinic}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="block text-[10px] font-semibold uppercase text-slate-400">
                        Verification
                      </span>
                      <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-teal-800">
                        <Mail className="h-3.5 w-3.5" />
                        OTP in email
                      </span>
                      <div>
                        <span
                          className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            verified
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {verified ? (
                            <>
                              <CheckCircle2 className="h-3 w-3" /> Checked In
                            </>
                          ) : (
                            'Pending OTP'
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 border-t border-slate-100 pt-3">
                    <button
                      onClick={() => setOtpModalBooking(bk)}
                      className="flex-1 rounded-2xl bg-[#0F5252] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0B3B3C] transition cursor-pointer"
                    >
                      {verified ? 'View Details' : 'Verify OTP & Check In'}
                    </button>
                    <button
                      onClick={() => cancelBooking(bk.id)}
                      className="inline-flex items-center gap-1 rounded-2xl border border-rose-100 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100 cursor-pointer"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Cancel
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
