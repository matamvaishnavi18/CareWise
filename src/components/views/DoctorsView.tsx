import React, { useMemo, useState } from 'react';
import {
  Search,
  Star,
  MapPin,
  Building2,
  BadgeCheck,
  SlidersHorizontal,
  Languages,
  BellRing,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Specialty } from '../../types';
import { formatCurrency } from '../../utils/storage';
import { DoctorAvatar } from '../ui/DoctorAvatar';

const SPECIALTIES: ('All' | Specialty)[] = [
  'All',
  'General Physician',
  'Cardiology',
  'Endocrinology',
  'Dermatology',
  'Pediatrics',
  'Orthopedics',
  'Neurology',
  'ENT',
];

type SortOption = 'rating' | 'fee' | 'experience';

export const DoctorsView: React.FC = () => {
  const {
    doctors,
    setSelectedDoctorId,
    startBookingForDoctor,
    triggerAppointmentReminders,
    isBookingRestricted,
  } = useApp();
  const [query, setQuery] = useState('');
  const [specialty, setSpecialty] = useState<'All' | Specialty>('All');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('rating');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return doctors
      .filter((d) => {
        if (specialty !== 'All' && d.specialty !== specialty) return false;
        if (availableOnly && !d.availableNow) return false;
        if (
          q &&
          !d.name.toLowerCase().includes(q) &&
          !d.specialty.toLowerCase().includes(q) &&
          !d.clinic.toLowerCase().includes(q) &&
          !d.area.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'fee') return a.fee - b.fee;
        return b.experienceYears - a.experienceYears;
      });
  }, [doctors, query, specialty, availableOnly, sortBy]);

  return (
    <div className="animate-fade-up space-y-5">
      {/* Automated Pre-Appointment Reminder Notice (30 / 20 / 10 min) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-teal-200 bg-teal-50/75 px-5 py-3.5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-[#0F5252] shadow-2xs">
            <BellRing className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-bold text-teal-950">
              Automatic Appointment Reminders Enabled
            </p>
            <p className="text-[11px] text-teal-800/85">
              You’ll receive a notification every 10 minutes during the 30 minutes before your
              visit (at 30m, 20m, and 10m before schedule).
            </p>
          </div>
        </div>
        <button
          onClick={() => triggerAppointmentReminders()}
          className="rounded-xl bg-[#0F5252] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0B3B3C] transition cursor-pointer"
        >
          Preview 30/20/10m Alerts
        </button>
      </div>

      {/* Search + Filter Controls (Video Call option removed) */}
      <div className="rounded-[26px] border border-[#E2E9E6] bg-white p-4 shadow-2xs sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by doctor name, specialty, clinic, or neighborhood..."
              className="h-11 w-full rounded-2xl border border-[#DCE6E3] bg-[#F8FBFA] pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none transition"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setAvailableOnly((p) => !p)}
              className={`inline-flex h-11 items-center gap-1.5 rounded-2xl border px-3.5 text-xs font-semibold transition cursor-pointer ${
                availableOnly
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                  : 'border-[#DCE6E3] bg-white text-slate-600 hover:border-teal-300'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  availableOnly ? 'bg-emerald-500' : 'bg-slate-300'
                }`}
              />
              Available Now
            </button>

            <div className="relative inline-flex h-11 items-center rounded-2xl border border-[#DCE6E3] bg-white px-3">
              <SlidersHorizontal className="mr-2 h-3.5 w-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort doctors"
                className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="rating">Highest Rated</option>
                <option value="fee">Lowest Fee</option>
                <option value="experience">Most Experienced</option>
              </select>
            </div>
          </div>
        </div>

        {/* Specialty Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {SPECIALTIES.map((sp) => {
            const active = specialty === sp;
            return (
              <button
                key={sp}
                onClick={() => setSpecialty(sp)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-[#0F5252] text-white shadow-xs'
                    : 'bg-[#F0F4F3] text-slate-600 hover:bg-teal-50 hover:text-teal-900'
                }`}
              >
                {sp}
              </button>
            );
          })}
        </div>
      </div>

      {/* Doctors Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-[26px] border border-dashed border-slate-300 bg-white py-14 text-center">
          <p className="font-display text-base font-bold text-slate-800">
            No doctors match your current filters
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filtered.map((doc) => (
            <article
              key={doc.id}
              onClick={() => setSelectedDoctorId(doc.id)}
              className="group flex flex-col justify-between rounded-[26px] border border-[#E2E9E6] bg-white p-5 shadow-2xs transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-lg hover:shadow-teal-950/5 cursor-pointer"
            >
              <div>
                <div className="flex items-start gap-4">
                  <DoctorAvatar doctor={doc} size="lg" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="flex items-center gap-1.5 font-display text-base font-bold text-slate-900 group-hover:text-teal-800 transition">
                          <span className="truncate">{doc.name}</span>
                          {doc.verified && (
                            <BadgeCheck className="h-4 w-4 shrink-0 text-teal-600" />
                          )}
                        </h3>
                        <p className="text-xs font-semibold text-teal-700">{doc.specialty}</p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {doc.qualifications} · {doc.experienceYears} yrs exp
                        </p>
                      </div>

                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                        <Building2 className="h-3 w-3 text-teal-700" />
                        In-Clinic
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        <strong className="font-semibold text-slate-900 tabular-nums">
                          {doc.rating}
                        </strong>
                        <span className="text-slate-400">({doc.reviewsCount})</span>
                      </span>
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">
                          {doc.clinic}, {doc.area} ({doc.distanceKm} km)
                        </span>
                      </span>
                    </div>

                    <p className="mt-2 flex items-center gap-1 text-[11px] text-slate-500">
                      <Languages className="h-3 w-3" />
                      {doc.languages.join(', ')}
                    </p>
                  </div>
                </div>

                {/* Clickable slots showing crowd level only */}
                <div className="mt-4 rounded-2xl bg-[#F6F9F8] p-3">
                  <div className="mb-2 flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-600">Next available slots</span>
                    <span className="font-medium text-emerald-700">{doc.nextAvailableLabel}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {doc.slots.slice(0, 4).map((slot) => (
                      <button
                        key={slot.id}
                        disabled={isBookingRestricted}
                        onClick={(e) => {
                          e.stopPropagation();
                          startBookingForDoctor(doc.id, slot.time);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE6E3] bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:border-[#0F5252] hover:bg-[#0F5252] hover:text-white disabled:opacity-50 transition cursor-pointer"
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            slot.queueLevel === 'low'
                              ? 'bg-emerald-500'
                              : slot.queueLevel === 'moderate'
                              ? 'bg-amber-400'
                              : 'bg-rose-500'
                          }`}
                        />
                        {slot.time}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
                <span className="text-xs font-semibold text-slate-700 tabular-nums">
                  {formatCurrency(doc.fee)} clinic visit
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedDoctorId(doc.id);
                    }}
                    className="rounded-2xl border border-[#DCE6E3] px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                  >
                    View Profile
                  </button>
                  <button
                    disabled={isBookingRestricted}
                    onClick={(e) => {
                      e.stopPropagation();
                      startBookingForDoctor(doc.id);
                    }}
                    className="rounded-2xl bg-[#0F5252] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#0B3B3C] disabled:opacity-50 transition cursor-pointer"
                  >
                    {isBookingRestricted ? 'Restricted' : 'Select Slot'}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
