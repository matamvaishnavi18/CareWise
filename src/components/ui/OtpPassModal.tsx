import React, { useState } from 'react';
import {
  X,
  MapPin,
  Calendar,
  CheckCircle2,
  ShieldCheck,
  Mail,
  AlertCircle,
  Lock,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatReadableDate } from '../../utils/storage';

export const OtpPassModal: React.FC = () => {
  const {
    otpModalBooking,
    setOtpModalBooking,
    getDoctorById,
    currentUser,
    verifyBookingOtp,
    cancelBooking,
  } = useApp();

  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');

  if (!otpModalBooking) return null;
  const booking = otpModalBooking;
  const doctor = getDoctorById(booking.doctorId);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError('');
    const res = verifyBookingOtp(booking.id, otpInput);
    if (!res.ok) {
      setOtpError(res.error ?? 'Incorrect OTP');
    } else {
      setOtpInput('');
    }
  };

  const isVerified = booking.otpVerified || booking.status === 'checked-in';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      onClick={() => setOtpModalBooking(null)}
    >
      <div
        className="animate-scale-in relative w-full max-w-md overflow-hidden rounded-[28px] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header — OTP is NEVER displayed publicly */}
        <div className="bg-grid-soft relative bg-gradient-to-br from-[#0B3B3C] via-[#0F5252] to-[#126866] px-6 pt-6 pb-7 text-white">
          <button
            onClick={() => setOtpModalBooking(null)}
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white/90 hover:bg-white/25 cursor-pointer"
            aria-label="Close OTP verification"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-teal-100">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
            Private Email OTP
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-teal-200/85">Appointment Token</p>
              <p className="font-mono text-3xl font-bold tracking-tight tabular-nums">
                #{booking.token}
              </p>
            </div>
            {isVerified ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400 px-3 py-1 text-xs font-bold text-emerald-950">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Verified
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-teal-100">
                <Lock className="h-3 w-3 text-teal-200" />
                Hidden for privacy
              </span>
            )}
          </div>

          <p className="mt-4 flex items-start gap-2 rounded-2xl bg-white/10 p-3 text-xs leading-relaxed text-teal-50 ring-1 ring-white/15">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-teal-200" />
            <span>
              Your secret 6-digit OTP has been sent exclusively to{' '}
              <strong className="break-all">
                {currentUser?.email || 'your registered email'}
              </strong>
              . Open your email and show that OTP at the hospital desk to confirm your identity.
            </span>
          </p>
        </div>

        {/* Details & Verification Input */}
        <div className="p-6 space-y-4">
          <div className="rounded-2xl bg-[#F6F9F8] p-4 space-y-2 text-xs text-slate-600">
            <p className="font-display text-base font-bold text-slate-900">
              {doctor?.name ?? 'Doctor'}
            </p>
            <p className="font-semibold text-teal-700">{doctor?.specialty}</p>
            <p className="flex items-center gap-2 pt-1">
              <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span>
                {formatReadableDate(booking.date)} · {booking.time}
              </span>
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span>{doctor?.clinic}</span>
            </p>
          </div>

          {!isVerified && booking.status === 'active' && (
            <form onSubmit={handleVerify} className="space-y-2.5">
              <label className="text-xs font-semibold text-slate-700">
                Enter OTP from your email to check in
              </label>
              <div className="flex gap-2">
                <input
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="6-digit OTP"
                  maxLength={6}
                  className="h-11 flex-1 rounded-2xl border border-[#DCE6E3] bg-[#F8FBFA] px-4 font-mono text-sm tracking-widest text-slate-900 focus:border-[#0F5252] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-2xl bg-[#0F5252] px-4 text-xs font-semibold text-white hover:bg-[#0B3B3C] cursor-pointer"
                >
                  Verify
                </button>
              </div>
              {otpError && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-rose-600">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {otpError}
                </p>
              )}
            </form>
          )}

          {booking.status !== 'completed' && booking.status !== 'cancelled' && (
            <button
              onClick={() => cancelBooking(booking.id)}
              className="w-full rounded-2xl py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
            >
              Cancel this appointment
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
