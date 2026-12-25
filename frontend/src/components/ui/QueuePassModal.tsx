import React from 'react';
import {
  X,
  MapPin,
  Clock,
  Video,
  CheckCircle2,
  FastForward,
  Sparkles,
  Calendar,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatReadableDate } from '../../utils/storage';
import { QrCodeSvg } from './QrCodeSvg';

export const QueuePassModal: React.FC = () => {
  const {
    queuePassModalBooking,
    setQueuePassModalBooking,
    getDoctorById,
    advanceQueue,
    checkInBooking,
    cancelBooking,
  } = useApp();

  if (!queuePassModalBooking) return null;
  const booking = queuePassModalBooking;
  const doctor = getDoctorById(booking.doctorId);
  const ahead = Math.max(0, booking.yourQueueNum - booking.currentServingNum);
  const progress =
    booking.status === 'completed' || booking.status === 'your-turn'
      ? 100
      : Math.max(12, Math.min(95, (booking.currentServingNum / booking.yourQueueNum) * 100));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      onClick={() => setQueuePassModalBooking(null)}
    >
      <div
        className="animate-scale-in relative w-full max-w-md overflow-hidden rounded-[28px] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top teal digital ticket header */}
        <div className="bg-grid-soft relative bg-gradient-to-br from-[#0B3B3C] via-[#0F5252] to-[#126866] px-6 pt-6 pb-8 text-white">
          <button
            onClick={() => setQueuePassModalBooking(null)}
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white/80 hover:bg-white/20 hover:text-white cursor-pointer"
            aria-label="Close pass"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-teal-100">
            <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-teal-300" />
            Digital Queue Pass
          </div>

          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-xs text-teal-200/80">Your Token</p>
              <p className="font-mono text-5xl font-bold tracking-tight tabular-nums">
                #{booking.token}
              </p>
            </div>
            <div className="text-right">
              {booking.status === 'your-turn' ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400 px-3 py-1 text-xs font-bold text-emerald-950">
                  <Sparkles className="h-3.5 w-3.5" />
                  Your Turn Now!
                </span>
              ) : booking.status === 'completed' ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
                  Visit Completed
                </span>
              ) : booking.status === 'checked-in' ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-teal-300 px-3 py-1 text-xs font-bold text-teal-950">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Checked In
                </span>
              ) : (
                <>
                  <p className="text-xs text-teal-200/80">Est. wait</p>
                  <p className="font-display text-2xl font-bold tabular-nums">
                    ~{booking.estWaitMin} min
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Live queue bar */}
          {booking.status !== 'cancelled' && (
            <div className="mt-5">
              <div className="mb-1.5 flex items-center justify-between text-xs text-teal-100/90 tabular-nums">
                <span>
                  Now serving #{booking.token.split('-')[0]}-
                  {String(booking.currentServingNum).padStart(2, '0')}
                </span>
                <span>{ahead === 0 ? 'Called!' : `${ahead} ahead`}</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-teal-300 to-emerald-300 transition-all duration-700"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Perforated tear divider */}
        <div className="relative flex items-center justify-between bg-white px-4">
          <div className="-ml-7 h-6 w-6 rounded-full bg-slate-950/50" />
          <div className="mx-2 flex-1 border-b-2 border-dashed border-slate-200" />
          <div className="-mr-7 h-6 w-6 rounded-full bg-slate-950/50" />
        </div>

        {/* Body */}
        <div className="px-6 pt-3 pb-6">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0 flex-1 space-y-2.5">
              <div>
                <p className="font-display text-lg font-bold text-slate-900">
                  {doctor?.name ?? 'Doctor'}
                </p>
                <p className="text-xs font-medium text-teal-700">{doctor?.specialty}</p>
              </div>
              <div className="space-y-1.5 text-xs text-slate-600">
                <p className="flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span>
                    {formatReadableDate(booking.date)} · {booking.time}
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  {booking.mode === 'video' ? (
                    <Video className="h-3.5 w-3.5 text-sky-500 shrink-0" />
                  ) : (
                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  )}
                  <span className="truncate">
                    {booking.mode === 'video' ? 'PulseSlot HD Video Room' : doctor?.clinic}
                  </span>
                </p>
                {booking.attachedRecordName && (
                  <p className="flex items-center gap-2 text-emerald-700 font-medium">
                    <Clock className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">Attached: {booking.attachedRecordName}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-1.5 shrink-0">
              <QrCodeSvg value={`PULSESLOT:${booking.id}:${booking.token}`} size={96} />
            </div>
          </div>

          {/* Interactive actions */}
          {booking.status !== 'completed' && booking.status !== 'cancelled' && (
            <div className="mt-6 space-y-2.5">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => checkInBooking(booking.id)}
                  disabled={booking.status === 'checked-in' || booking.status === 'your-turn'}
                  className="flex items-center justify-center gap-1.5 rounded-2xl bg-[#0F5252] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0B3B3C] disabled:opacity-50 transition cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {booking.status === 'checked-in' ? 'Checked In' : 'Check In'}
                </button>
                <button
                  onClick={() => advanceQueue(booking.id)}
                  className="flex items-center justify-center gap-1.5 rounded-2xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm font-semibold text-teal-900 hover:bg-teal-100 transition cursor-pointer"
                >
                  <FastForward className="h-4 w-4" />
                  Simulate Next
                </button>
              </div>
              <button
                onClick={() => cancelBooking(booking.id)}
                className="w-full rounded-2xl py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
              >
                Release & cancel this slot
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
