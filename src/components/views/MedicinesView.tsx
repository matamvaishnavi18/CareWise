import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BellRing,
  Check,
  Clock,
  Pill,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  SkipForward,
  Trash2,
  Utensils,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { MealRelation, MealSlot, Medicine } from '../../types';
import { formatTime24To12, getTimeOfDayFrom24 } from '../../utils/storage';
import { ProgressRing } from '../ui/ProgressRing';

const ACCENTS = ['#0F5252', '#0284C7', '#D97706', '#E11D48', '#7C3AED', '#059669'];

export const MedicinesView: React.FC = () => {
  const {
    medicines,
    setMedicineStatus,
    addMedicine,
    deleteMedicine,
    refillMedicine,
    triggerMedicineAlert,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'taken' | 'low'>('all');

  // Inline "Enter medicine details first" form state
  const [name, setName] = useState('');
  const [time24, setTime24] = useState('08:30');
  const [mealRelation, setMealRelation] = useState<MealRelation>('After');
  const [mealSlot, setMealSlot] = useState<MealSlot>('Breakfast');
  const [boughtCount, setBoughtCount] = useState('15');
  const [dosage, setDosage] = useState('1 tablet');

  const takenCount = medicines.filter((m) => m.status === 'taken').length;
  const pendingCount = medicines.filter(
    (m) => m.status === 'pending' || m.status === 'snoozed'
  ).length;
  const lowStockCount = medicines.filter((m) => m.remainingUnits <= 5).length;
  const adherencePct = medicines.length ? Math.round((takenCount / medicines.length) * 100) : 0;

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return medicines.filter((m) => {
      if (q && !m.name.toLowerCase().includes(q) && !m.mealSlot.toLowerCase().includes(q)) {
        return false;
      }
      if (filter === 'pending') return m.status === 'pending' || m.status === 'snoozed';
      if (filter === 'taken') return m.status === 'taken';
      if (filter === 'low') return m.remainingUnits <= 5;
      return true;
    });
  }, [medicines, searchQuery, filter]);

  const handleAddMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const units = Math.max(1, Number(boughtCount) || 1);
    const instruction: Medicine['instruction'] =
      mealRelation === 'Before' ? 'Before meal' : 'After meal';

    addMedicine({
      name: name.trim(),
      dosage: dosage.trim() || '1 tablet',
      form: 'Tablet',
      timeOfDay: getTimeOfDayFrom24(time24),
      scheduledTime: formatTime24To12(time24),
      time24,
      mealSlot,
      mealRelation,
      instruction,
      prescribedBy: 'Self-entered',
      purpose: `${mealRelation} ${mealSlot.toLowerCase()}`,
      remainingUnits: units,
      totalUnits: units,
      accentColor: ACCENTS[medicines.length % ACCENTS.length],
    });
    setName('');
    setBoughtCount('15');
  };

  return (
    <div className="animate-fade-up space-y-5">
      {/* Step 1: Enter Medicine Details First */}
      <form
        onSubmit={handleAddMedicine}
        className="rounded-[26px] border border-[#DCE6E3] bg-white p-5 shadow-2xs space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">
              Add Medicine Details First
            </h3>
            <p className="text-xs text-slate-500">
              Alerts automatically fire at your chosen time and remind you whether to eat food
              first or not.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <ProgressRing
              value={adherencePct}
              size={44}
              strokeWidth={5}
              progressColor={adherencePct === 100 ? '#10B981' : '#0F5252'}
            >
              <span className="font-mono text-[10px] font-bold text-slate-900 tabular-nums">
                {adherencePct}%
              </span>
            </ProgressRing>
            <span className="text-xs font-semibold text-slate-600 tabular-nums">
              {takenCount}/{medicines.length} taken
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <label className="text-[11px] font-semibold text-slate-600">Medicine Name *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Paracetamol 500mg"
              className="mt-1 h-10 w-full rounded-xl border border-[#DCE6E3] bg-[#F8FBFA] px-3 text-xs text-slate-900 focus:border-[#0F5252] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-600">Time to Intake *</label>
            <input
              type="time"
              required
              value={time24}
              onChange={(e) => setTime24(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-[#DCE6E3] bg-[#F8FBFA] px-3 font-mono text-xs text-slate-900 focus:border-[#0F5252] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-600">Before / After</label>
            <select
              value={mealRelation}
              onChange={(e) => setMealRelation(e.target.value as MealRelation)}
              className="mt-1 h-10 w-full rounded-xl border border-[#DCE6E3] bg-[#F8FBFA] px-2.5 text-xs text-slate-900 focus:outline-none"
            >
              <option value="Before">Before</option>
              <option value="After">After</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-600">Meal</label>
            <select
              value={mealSlot}
              onChange={(e) => setMealSlot(e.target.value as MealSlot)}
              className="mt-1 h-10 w-full rounded-xl border border-[#DCE6E3] bg-[#F8FBFA] px-2.5 text-xs text-slate-900 focus:outline-none"
            >
              <option value="Breakfast">Breakfast</option>
              <option value="Lunch">Lunch</option>
              <option value="Dinner">Dinner</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-600">
              No. Bought (Qty) *
            </label>
            <input
              type="number"
              min={1}
              max={500}
              required
              value={boughtCount}
              onChange={(e) => setBoughtCount(e.target.value)}
              placeholder="15"
              className="mt-1 h-10 w-full rounded-xl border border-[#DCE6E3] bg-[#F8FBFA] px-3 text-xs text-slate-900 focus:border-[#0F5252] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs">
            <label className="font-semibold text-slate-600">Dosage:</label>
            <input
              value={dosage}
              onChange={(e) => setDosage(e.target.value)}
              placeholder="1 tablet"
              className="h-9 w-36 rounded-xl border border-[#DCE6E3] bg-[#F8FBFA] px-2.5 text-xs focus:outline-none"
            />
            <span className="hidden items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-medium text-teal-800 sm:inline-flex">
              <Utensils className="h-3 w-3" />
              Will remind: {mealRelation === 'Before' ? `Do NOT eat ${mealSlot.toLowerCase()} first` : `Have ${mealSlot.toLowerCase()} first`}
            </span>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-2xl bg-[#0F5252] px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-[#0B3B3C] transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Save & Schedule Alert
          </button>
        </div>
      </form>

      {/* Search bar ("Search medicine") + Filter Pills (NO Book Slot button) */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search medicine"
            className="h-10.5 w-full rounded-2xl border border-[#DCE6E3] bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs focus:border-[#0F5252] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: `All (${medicines.length})` },
              { id: 'pending', label: `Upcoming (${pendingCount})` },
              { id: 'taken', label: `Taken (${takenCount})` },
              { id: 'low', label: `Low Stock (${lowStockCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#0F5252] text-white shadow-xs'
                  : 'border border-[#E2E9E6] bg-white text-slate-600 hover:border-teal-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Medicine List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-[26px] border border-dashed border-slate-300 bg-white py-12 text-center text-sm text-slate-500">
            No medicines found matching “{searchQuery}”.
          </div>
        ) : (
          filtered.map((med) => {
            const isTaken = med.status === 'taken';
            const isSnoozed = med.status === 'snoozed';
            const isSkipped = med.status === 'skipped';
            const isLow = med.remainingUnits <= 5;
            const stockPct = Math.round((med.remainingUnits / Math.max(1, med.totalUnits)) * 100);

            return (
              <div
                key={med.id}
                className={`flex flex-col gap-3 rounded-[24px] border p-4 shadow-2xs transition sm:flex-row sm:items-center sm:justify-between ${
                  isTaken
                    ? 'border-emerald-200/80 bg-emerald-50/45'
                    : isSnoozed
                    ? 'border-amber-200 bg-amber-50/45'
                    : isSkipped
                    ? 'border-slate-200 bg-slate-50 opacity-75'
                    : 'border-[#E2E9E6] bg-white hover:border-teal-300'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <div
                    className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-xs"
                    style={{ backgroundColor: isTaken ? '#10B981' : med.accentColor }}
                  >
                    {isTaken ? (
                      <Check className="h-5 w-5" strokeWidth={2.8} />
                    ) : (
                      <Pill className="h-5 w-5" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4
                        className={`font-display text-sm font-bold ${
                          isTaken ? 'text-slate-500 line-through' : 'text-slate-900'
                        }`}
                      >
                        {med.name}
                      </h4>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-700 tabular-nums">
                        {med.scheduledTime}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-[10px] font-semibold text-teal-900">
                        <Utensils className="h-2.5 w-2.5" />
                        {med.mealRelation} {med.mealSlot}
                      </span>
                    </div>

                    <p className="mt-0.5 text-xs text-slate-500">
                      {med.dosage} ·{' '}
                      <strong className="text-slate-700">
                        {med.mealRelation === 'Before'
                          ? `Take BEFORE ${med.mealSlot.toLowerCase()} (don't eat yet)`
                          : `Have ${med.mealSlot.toLowerCase()} first, then take`}
                      </strong>
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className={`h-full rounded-full ${isLow ? 'bg-rose-500' : 'bg-teal-600'}`}
                            style={{ width: `${Math.max(6, stockPct)}%` }}
                          />
                        </div>
                        <span
                          className={`text-[10px] font-semibold tabular-nums ${
                            isLow ? 'text-rose-600' : 'text-slate-500'
                          }`}
                        >
                          {med.remainingUnits}/{med.totalUnits} left
                        </span>
                      </div>
                      {isLow && (
                        <button
                          onClick={() => refillMedicine(med.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                        >
                          <RefreshCw className="h-2.5 w-2.5" /> Refill
                        </button>
                      )}
                      {isLow && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-rose-600">
                          <AlertTriangle className="h-3 w-3" /> Low stock
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                  <button
                    onClick={() => triggerMedicineAlert(med)}
                    className="inline-flex items-center gap-1 rounded-xl border border-teal-200 bg-teal-50 px-2.5 py-2 text-xs font-semibold text-teal-900 hover:bg-teal-100 transition cursor-pointer"
                    title="Send food + medicine alert now"
                  >
                    <BellRing className="h-3.5 w-3.5" />
                    Test Alert
                  </button>
                  {!isTaken ? (
                    <>
                      <button
                        onClick={() => setMedicineStatus(med.id, 'taken')}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#0F5252] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0B3B3C] transition cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" /> Take
                      </button>
                      <button
                        onClick={() => setMedicineStatus(med.id, 'snoozed')}
                        className="rounded-xl border border-amber-200 bg-amber-50 p-2 text-amber-800 hover:bg-amber-100 cursor-pointer"
                        title="Snooze 15 min"
                      >
                        <Clock className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setMedicineStatus(med.id, 'skipped')}
                        className="rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-100 cursor-pointer"
                        title="Skip dose"
                      >
                        <SkipForward className="h-3.5 w-3.5" />
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setMedicineStatus(med.id, 'pending')}
                      className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Undo
                    </button>
                  )}
                  <button
                    onClick={() => deleteMedicine(med.id)}
                    className="rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    aria-label={`Delete ${med.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
