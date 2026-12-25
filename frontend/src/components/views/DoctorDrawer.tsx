import React from 'react';
import {
  X,
  BadgeCheck,
  Star,
  MapPin,
  Clock,
  GraduationCap,
  Languages,
  Video,
  Building2,
  CalendarClock,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/storage';
import { DoctorAvatar } from '../ui/DoctorAvatar';

export const DoctorDrawer: React.FC = () => {
  const { selectedDoctorId, setSelectedDoctorId, getDoctorById, startBookingForDoctor } =
    useApp();

  if (!selectedDoctorId) return null;
  const doctor = getDoctorById(selectedDoctorId);
  if (!doctor) return null;

  const estWait = doctor.currentWaiting * Math.round(doctor.avgConsultMin * 0.65);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs"
      onClick={() => setSelectedDoctorId(null)}
    >
      <aside
        className="animate-slide-right flex h-full w-full max-w-lg flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
          <div className="flex items-center gap-4 min-w-0">
            <DoctorAvatar doctor={doctor} size="lg" />
            <div className="min-w-0">
              <h2 className="flex items-center gap-1.5 font-display text-lg font-bold text-slate-900">
                <span className="truncate">{doctor.name}</span>
                {doctor.verified && <BadgeCheck className="h-4.5 w-4.5 text-teal-600 shrink-0" />}
              </h2>
              <p className="text-sm font-semibold text-teal-700">{doctor.specialty}</p>
              <p className="text-xs text-slate-500">
                {doctor.qualifications} · {doctor.experienceYears} years experience
              </p>
            </div>
          </div>
          <button
            onClick={() => setSelectedDoctorId(null)}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            aria-label="Close doctor profile"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Live queue snapshot */}
          <div className="rounded-2xl bg-gradient-to-br from-[#0B3B3C] to-[#136563] p-4 text-white">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-teal-200">
                <span className="h-2 w-2 animate-pulse-soft rounded-full bg-emerald-300" />
                Live Clinic Queue
              </span>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold">
                {doctor.nextAvailableLabel}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-white/10 p-2.5">
                <p className="font-mono text-xl font-bold tabular-nums">{doctor.currentWaiting}</p>
                <p className="text-[10px] text-teal-100/80">Patients ahead</p>
              </div>
              <div className="rounded-xl bg-white/10 p-2.5">
                <p className="font-mono text-xl font-bold tabular-nums">~{estWait}m</p>
                <p className="text-[10px] text-teal-100/80">Est. wait</p>
              </div>
              <div className="rounded-xl bg-white/10 p-2.5">
                <p className="font-mono text-xl font-bold tabular-nums">{doctor.avgConsultMin}m</p>
                <p className="text-[10px] text-teal-100/80">Avg consult</p>
              </div>
            </div>
          </div>

          {/* Quick stats */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl border border-slate-100 bg-[#F8FBFA] p-3">
              <p className="flex items-center justify-center gap-1 font-display text-base font-bold text-slate-900 tabular-nums">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {doctor.rating}
              </p>
              <p className="text-[11px] text-slate-500">{doctor.reviewsCount} reviews</p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-[#F8FBFA] p-3">
              <p className="font-display text-base font-bold text-slate-900 tabular-nums">
                {formatCurrency(doctor.fee)}
              </p>
              <p className="text-[11px] text-slate-500">Consult fee</p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-[#F8FBFA] p-3">
              <p className="font-display text-base font-bold text-slate-900 tabular-nums">
                {doctor.distanceKm} km
              </p>
              <p className="text-[11px] text-slate-500">{doctor.area}</p>
            </div>
          </div>

          {/* About */}
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">About</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{doctor.about}</p>
          </div>

          {/* Clinic Info */}
          <div className="space-y-2.5 rounded-2xl border border-slate-100 bg-[#F8FBFA] p-4 text-xs text-slate-600">
            <p className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 text-teal-700 shrink-0" />
              <span className="font-medium text-slate-800">
                {doctor.clinic}, {doctor.area}
              </span>
            </p>
            <p className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 text-teal-700 shrink-0" />
              <span>{doctor.clinicHours}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Languages className="h-4 w-4 text-teal-700 shrink-0" />
              <span>Speaks {doctor.languages.join(', ')}</span>
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {doctor.modes.includes('in-clinic') && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 font-semibold text-slate-700 ring-1 ring-slate-200">
                  <Building2 className="h-3 w-3 text-teal-700" /> In-Clinic Visit
                </span>
              )}
              {doctor.modes.includes('video') && (
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-1 font-semibold text-sky-800 ring-1 ring-sky-200">
                  <Video className="h-3 w-3" /> Video Consult
                </span>
              )}
            </div>
          </div>

          {/* Education */}
          <div>
            <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-slate-900">
              <GraduationCap className="h-4 w-4 text-teal-700" />
              Education & Training
            </h3>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
              {doctor.education.map((edu, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>{edu}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Facilities */}
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">Clinic Facilities</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {doctor.facilities.map((fac) => (
                <span
                  key={fac}
                  className="rounded-xl bg-teal-50 px-3 py-1 text-xs font-medium text-teal-900"
                >
                  {fac}
                </span>
              ))}
            </div>
          </div>

          {/* Pick a slot directly */}
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">Available Slots Today</h3>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {doctor.slots.slice(0, 6).map((slot) => (
                <button
                  key={slot.id}
                  onClick={() => startBookingForDoctor(doctor.id, slot.time)}
                  className="flex flex-col items-center rounded-xl border border-[#DCE6E3] bg-white px-2 py-2.5 text-xs transition hover:border-[#0F5252] hover:bg-teal-50 cursor-pointer"
                >
                  <span className="font-semibold text-slate-900">{slot.time}</span>
                  <span
                    className={`mt-0.5 text-[10px] font-medium ${
                      slot.queueLevel === 'low'
                        ? 'text-emerald-700'
                        : slot.queueLevel === 'moderate'
                        ? 'text-amber-700'
                        : 'text-rose-600'
                    }`}
                  >
                    ~{slot.estWaitMin}m wait
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Patient Reviews */}
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">Patient Feedback</h3>
            <div className="mt-2.5 space-y-3">
              {doctor.sampleReviews.map((rev, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-slate-100 bg-[#F9FBFA] p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900">{rev.author}</span>
                    <span className="text-[11px] text-slate-400">{rev.date}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-0.5">
                    {Array.from({ length: rev.rating }).map((_, s) => (
                      <Star key={s} className="h-3 w-3 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="mt-1.5 leading-relaxed text-slate-600">{rev.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky footer CTA */}
        <div className="border-t border-slate-100 bg-white px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] text-slate-400">Consultation Fee</p>
            <p className="font-display text-xl font-extrabold text-slate-900 tabular-nums">
              {formatCurrency(doctor.fee)}
            </p>
          </div>
          <button
            onClick={() => startBookingForDoctor(doctor.id)}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#0F5252] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-teal-900/15 hover:bg-[#0B3B3C] transition cursor-pointer"
          >
            <CalendarClock className="h-4.5 w-4.5" />
            Pre-Book Low-Wait Slot
          </button>
        </div>
      </aside>
    </div>
  );
};
