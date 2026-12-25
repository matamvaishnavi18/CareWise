import React, { useMemo, useState } from 'react';
import {
  Search,
  Star,
  Clock,
  MapPin,
  Video,
  Building2,
  BadgeCheck,
  SlidersHorizontal,
  Languages,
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

type SortOption = 'wait' | 'rating' | 'fee' | 'experience';

export const DoctorsView: React.FC = () => {
  const { doctors, setSelectedDoctorId, startBookingForDoctor } = useApp();
  const [query, setQuery] = useState('');
  const [specialty, setSpecialty] = useState<'All' | Specialty>('All');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [videoOnly, setVideoOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('wait');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return doctors
      .filter((d) => {
        if (specialty !== 'All' && d.specialty !== specialty) return false;
        if (availableOnly && !d.availableNow) return false;
        if (videoOnly && !d.modes.includes('video')) return false;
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
        if (sortBy === 'wait') return a.currentWaiting - b.currentWaiting;
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'fee') return a.fee - b.fee;
        return b.experienceYears - a.experienceYears;
      });
  }, [doctors, query, specialty, availableOnly, videoOnly, sortBy]);

  return (
    <div className="animate-fade-up space-y-6">
      {/* Search + Filter Controls */}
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

            <button
              onClick={() => setVideoOnly((p) => !p)}
              className={`inline-flex h-11 items-center gap-1.5 rounded-2xl border px-3.5 text-xs font-semibold transition cursor-pointer ${
                videoOnly
                  ? 'border-sky-600 bg-sky-50 text-sky-800'
                  : 'border-[#DCE6E3] bg-white text-slate-600 hover:border-teal-300'
              }`}
            >
              <Video className="h-3.5 w-3.5" />
              Video Consult
            </button>

            <div className="relative inline-flex h-11 items-center rounded-2xl border border-[#DCE6E3] bg-white px-3">
              <SlidersHorizontal className="mr-2 h-3.5 w-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort doctors"
                className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="wait">Shortest Queue</option>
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

      {/* Results Header */}
      <div className="flex items-center justify-between px-1">
        <p className="text-xs font-semibold text-slate-500">
          Showing <span className="text-slate-900">{filtered.length}</span> verified doctor
          {filtered.length === 1 ? '' : 's'}
        </p>
        {(specialty !== 'All' || availableOnly || videoOnly || query) && (
          <button
            onClick={() => {
              setSpecialty('All');
              setAvailableOnly(false);
              setVideoOnly(false);
              setQuery('');
            }}
            className="text-xs font-semibold text-teal-700 hover:text-teal-900 cursor-pointer"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Doctors Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-[26px] border border-dashed border-slate-300 bg-white py-16 text-center">
          <p className="font-display text-base font-bold text-slate-800">
            No doctors match your current filters
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Try clearing a filter or broadening your search term.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filtered.map((doc) => {
            const waitColor =
              doc.currentWaiting <= 2
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : doc.currentWaiting <= 3
                ? 'bg-amber-50 text-amber-800 border-amber-200'
                : 'bg-rose-50 text-rose-700 border-rose-200';

            const estWait = doc.currentWaiting * Math.round(doc.avgConsultMin * 0.65);

            return (
              <article
                key={doc.id}
                onClick={() => setSelectedDoctorId(doc.id)}
                className="group flex flex-col justify-between rounded-[26px] border border-[#E2E9E6] bg-white p-5 shadow-2xs transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-lg hover:shadow-teal-950/5 cursor-pointer"
              >
                <div>
                  {/* Top row */}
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

                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold tabular-nums ${waitColor}`}
                        >
                          <Clock className="h-3 w-3" />
                          {doc.currentWaiting} ahead · ~{estWait}m
                        </span>
                      </div>

                      {/* Metadata row */}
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

                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Languages className="h-3 w-3" />
                          {doc.languages.join(', ')}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          {doc.modes.includes('in-clinic') && (
                            <span className="inline-flex items-center gap-0.5 rounded-md bg-slate-100 px-1.5 py-0.5 font-medium text-slate-600">
                              <Building2 className="h-2.5 w-2.5" /> In-Clinic
                            </span>
                          )}
                          {doc.modes.includes('video') && (
                            <span className="inline-flex items-center gap-0.5 rounded-md bg-sky-50 px-1.5 py-0.5 font-medium text-sky-700">
                              <Video className="h-2.5 w-2.5" /> Video
                            </span>
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Quick clickable slots */}
                  <div className="mt-4 rounded-2xl bg-[#F6F9F8] p-3">
                    <div className="mb-2 flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-slate-600">
                        Next low-wait slots
                      </span>
                      <span className="font-medium text-emerald-700">
                        {doc.nextAvailableLabel}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {doc.slots.slice(0, 4).map((slot) => (
                        <button
                          key={slot.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            startBookingForDoctor(doc.id, slot.time);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE6E3] bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:border-[#0F5252] hover:bg-[#0F5252] hover:text-white transition cursor-pointer"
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

                {/* Footer */}
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
                  <div>
                    <span className="text-[11px] text-slate-400">Consultation fee</span>
                    <p className="font-display text-base font-bold text-slate-900 tabular-nums">
                      {formatCurrency(doc.fee)}
                    </p>
                  </div>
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
                      onClick={(e) => {
                        e.stopPropagation();
                        startBookingForDoctor(doc.id);
                      }}
                      className="rounded-2xl bg-[#0F5252] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#0B3B3C] transition cursor-pointer"
                    >
                      Pre-Book Slot
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
