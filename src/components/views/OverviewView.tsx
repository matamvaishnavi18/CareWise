import React from 'react';
import {
  AlertTriangle,
  Ban,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  Lock,
  MapPin,
  Pill,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatReadableDate } from '../../utils/storage';
import { ProgressRing } from '../ui/ProgressRing';

export const OverviewView: React.FC = () => {
  const {
    bookings,
    medicines,
    prescriptions,
    missedAppointmentsCount,
    isBookingRestricted,
    setOtpModalBooking,
    getDoctorById,
    navigateToSection,
  } = useApp();

  const activeAppointment = bookings.find(
    (b) => b.status === 'active' || b.status === 'checked-in' || b.status === 'your-turn'
  );
  const activeDoctor = activeAppointment ? getDoctorById(activeAppointment.doctorId) : undefined;
  const isCheckedIn =
    activeAppointment?.otpVerified ||
    activeAppointment?.status === 'checked-in' ||
    activeAppointment?.status === 'your-turn';

  const takenCount = medicines.filter((m) => m.status === 'taken').length;
  const pendingCount = medicines.filter((m) => m.status === 'pending' || m.status === 'snoozed').length;
  const adherencePct = medicines.length ? Math.round((takenCount / medicines.length) * 100) : 0;

  const activeRxCount = prescriptions.filter((rx) => rx.status === 'active').length;
  const refillSoonCount = prescriptions.filter((rx) => rx.status === 'refill-soon').length;

  return (
    <div className="animate-fade-up space-y-5">
      {/* Restriction Banner if missed > 5 — NO reset option */}
      {isBookingRestricted && (
        <div className="flex items-start gap-3 rounded-[24px] border border-rose-200 bg-rose-50 px-5 py-4 text-rose-900 shadow-2xs">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-700">
            <Ban className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-sm font-bold text-rose-900">
              Slot Booking Restricted ({missedAppointmentsCount} Missed Appointments)
            </p>
            <p className="mt-0.5 text-xs text-rose-700">
              You have missed more than 5 appointments. New slot bookings are permanently locked
              on this account. Please contact the hospital desk if you need assistance.
            </p>
          </div>
        </div>
      )}

      {/* 4 Focused Status Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* 1. Medicine Intake Status */}
        <button
          onClick={() => navigateToSection('medicines')}
          className="group flex flex-col justify-between rounded-[24px] border border-[#E2E9E6] bg-white p-5 text-left shadow-2xs transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md cursor-pointer"
        >
          <div className="flex items-start justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              <Pill className="h-5 w-5" />
            </span>
            <ProgressRing
              value={adherencePct}
              size={52}
              strokeWidth={5}
              progressColor={adherencePct === 100 ? '#10B981' : '#0F5252'}
            >
              <span className="font-mono text-[10px] font-bold text-slate-900 tabular-nums">
                {adherencePct}%
              </span>
            </ProgressRing>
          </div>
          <div className="mt-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Medicine Intake Status
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-slate-900 tabular-nums">
              {takenCount}/{medicines.length}{' '}
              <span className="text-sm font-medium text-slate-500">taken</span>
            </p>
            <p
              className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                pendingCount === 0
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-amber-50 text-amber-800'
              }`}
            >
              {pendingCount === 0 ? 'All doses taken today' : `${pendingCount} pending today`}
            </p>
          </div>
        </button>

        {/* 2. Prescriptions Stored */}
        <button
          onClick={() => navigateToSection('prescriptions')}
          className="group flex flex-col justify-between rounded-[24px] border border-[#E2E9E6] bg-white p-5 text-left shadow-2xs transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md cursor-pointer"
        >
          <div className="flex items-start justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
              <ClipboardList className="h-5 w-5" />
            </span>
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
          </div>
          <div className="mt-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Prescriptions Stored
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-slate-900 tabular-nums">
              {prescriptions.length}{' '}
              <span className="text-sm font-medium text-slate-500">records</span>
            </p>
            <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-800">
              {activeRxCount} active{refillSoonCount > 0 ? ` · ${refillSoonCount} refill soon` : ''}
            </p>
          </div>
        </button>

        {/* 3. Active Appointment Check-In Status */}
        <button
          onClick={() =>
            activeAppointment
              ? setOtpModalBooking(activeAppointment)
              : navigateToSection('booking')
          }
          className="group flex flex-col justify-between rounded-[24px] border border-[#E2E9E6] bg-white p-5 text-left shadow-2xs transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md cursor-pointer"
        >
          <div className="flex items-start justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-50 text-teal-800">
              <CalendarClock className="h-5 w-5" />
            </span>
            {activeAppointment && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  isCheckedIn
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {isCheckedIn ? (
                  <>
                    <CheckCircle2 className="h-3 w-3" /> Checked In
                  </>
                ) : (
                  <>
                    <Clock className="h-3 w-3" /> Not Checked In
                  </>
                )}
              </span>
            )}
          </div>
          <div className="mt-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Active Appointment
            </p>
            {activeAppointment ? (
              <>
                <p className="mt-1 truncate font-display text-lg font-extrabold text-slate-900">
                  {formatReadableDate(activeAppointment.date)} · {activeAppointment.time}
                </p>
                <p className="mt-1 truncate text-xs text-slate-500">
                  {activeDoctor?.name ?? 'Scheduled Doctor'} · OTP sent to email
                </p>
              </>
            ) : (
              <>
                <p className="mt-1 font-display text-lg font-bold text-slate-700">
                  None Scheduled
                </p>
                <p className="mt-1 text-xs text-teal-700 font-medium">
                  Go to Slot Booking →
                </p>
              </>
            )}
          </div>
        </button>

        {/* 4. Missed Appointments Counter */}
        <div
          className={`flex flex-col justify-between rounded-[24px] border p-5 shadow-2xs ${
            isBookingRestricted
              ? 'border-rose-300 bg-rose-50/70'
              : missedAppointmentsCount >= 4
              ? 'border-amber-200 bg-amber-50/50'
              : 'border-[#E2E9E6] bg-white'
          }`}
        >
          <div className="flex items-start justify-between">
            <span
              className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
                isBookingRestricted
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-amber-50 text-amber-700'
              }`}
            >
              {isBookingRestricted ? (
                <Ban className="h-5 w-5" />
              ) : (
                <AlertTriangle className="h-5 w-5" />
              )}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                isBookingRestricted
                  ? 'bg-rose-200 text-rose-900'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {isBookingRestricted ? 'RESTRICTED' : 'MAX 5'}
            </span>
          </div>
          <div className="mt-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Missed Appointments
            </p>
            <p
              className={`mt-1 font-display text-2xl font-extrabold tabular-nums ${
                isBookingRestricted ? 'text-rose-700' : 'text-slate-900'
              }`}
            >
              {missedAppointmentsCount}{' '}
              <span className="text-sm font-medium text-slate-500">/ 5 allowed</span>
            </p>
            <p className="mt-2 text-[11px] font-medium text-slate-500">
              {isBookingRestricted
                ? 'Booking locked — limit exceeded.'
                : `${Math.max(0, 5 - missedAppointmentsCount)} remaining before restriction.`}
            </p>
          </div>
        </div>
      </div>

      {/* Detailed Active Appointment Status Banner */}
      {activeAppointment && activeDoctor && (
        <div className="bg-grid-soft rounded-[26px] bg-gradient-to-br from-[#0B3B3C] via-[#0F5252] to-[#136966] p-6 text-white shadow-lg shadow-teal-950/10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-teal-100">
                <span className="h-2 w-2 animate-pulse-soft rounded-full bg-emerald-300" />
                {isCheckedIn ? 'Status: Checked In' : 'Status: Not Checked In Yet'}
              </span>
              <h3 className="font-display text-xl font-bold">{activeDoctor.name}</h3>
              <p className="text-xs text-teal-100/85">
                {activeDoctor.specialty} · {formatReadableDate(activeAppointment.date)} at{' '}
                {activeAppointment.time}
              </p>
              <p className="flex items-center gap-1.5 text-xs text-teal-200">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                {activeDoctor.clinic}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-2xl bg-white/12 px-4 py-2.5 text-xs font-semibold text-teal-100 ring-1 ring-white/20">
                <Lock className="h-4 w-4 text-teal-200" />
                <span>OTP sent privately to your email</span>
              </div>
              <button
                onClick={() => setOtpModalBooking(activeAppointment)}
                className="rounded-2xl bg-white px-4 py-2.5 text-xs font-semibold text-[#0B3B3C] shadow-xs hover:bg-teal-50 transition cursor-pointer"
              >
                {isCheckedIn ? 'View Visit Details' : 'Verify OTP & Check In'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
