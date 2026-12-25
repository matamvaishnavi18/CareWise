import React, { useMemo, useState } from 'react';
import {
  BellRing,
  Check,
  Clock,
  Moon,
  Plus,
  RefreshCw,
  RotateCcw,
  Sun,
  Sunrise,
  Sunset,
  Trash2,
  X,
  AlertTriangle,
  Pill,
  SkipForward,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { WEEKLY_ADHERENCE_DAYS } from '../../data/seedData';
import type { Medicine, TimeOfDaySlot } from '../../types';
import { ProgressRing } from '../ui/ProgressRing';

const PERIODS: { key: TimeOfDaySlot; label: string; range: string; icon: React.FC<{ className?: string }> }[] = [
  { key: 'Morning', label: 'Morning', range: '6:00 AM – 11:59 AM', icon: Sunrise },
  { key: 'Afternoon', label: 'Afternoon', range: '12:00 PM – 4:59 PM', icon: Sun },
  { key: 'Evening', label: 'Evening', range: '5:00 PM – 8:29 PM', icon: Sunset },
  { key: 'Bedtime', label: 'Bedtime', range: '8:30 PM – 11:59 PM', icon: Moon },
];

const ACCENTS = ['#0F5252', '#0284C7', '#D97706', '#E11D48', '#7C3AED', '#059669'];

export const MedicinesView: React.FC = () => {
  const {
    medicines,
    setMedicineStatus,
    addMedicine,
    deleteMedicine,
    refillMedicine,
    pushToast,
  } = useApp();

  const [filter, setFilter] = useState<'all' | 'pending' | 'taken' | 'low'>('all');
  const [modalOpen, setModalOpen] = useState(false);

  // Add medicine form state
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('1 tablet');
  const [form, setForm] = useState<Medicine['form']>('Tablet');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDaySlot>('Morning');
  const [scheduledTime, setScheduledTime] = useState('08:30 AM');
  const [instruction, setInstruction] = useState<Medicine['instruction']>('After meal');
  const [prescribedBy, setPrescribedBy] = useState('Dr. Rohan Kulkarni');
  const [purpose, setPurpose] = useState('');
  const [totalUnits, setTotalUnits] = useState(30);
  const [accentColor, setAccentColor] = useState(ACCENTS[0]);

  const takenCount = medicines.filter((m) => m.status === 'taken').length;
  const pendingCount = medicines.filter((m) => m.status === 'pending' || m.status === 'snoozed').length;
  const lowStockCount = medicines.filter((m) => m.remainingUnits <= 7).length;
  const adherencePct = medicines.length ? Math.round((takenCount / medicines.length) * 100) : 0;

  const filtered = useMemo(() => {
    return medicines.filter((m) => {
      if (filter === 'pending') return m.status === 'pending' || m.status === 'snoozed';
      if (filter === 'taken') return m.status === 'taken';
      if (filter === 'low') return m.remainingUnits <= 7;
      return true;
    });
  }, [medicines, filter]);

  const handleTestReminder = () => {
    const nextMed = medicines.find((m) => m.status === 'pending') ?? medicines[0];
    if (!nextMed) return;
    pushToast({
      title: `Time for ${nextMed.name}`,
      message: `${nextMed.dosage} · ${nextMed.instruction} (scheduled ${nextMed.scheduledTime})`,
      tone: 'warning',
      actionLabel: 'Mark Taken',
      onAction: () => setMedicineStatus(nextMed.id, 'taken'),
    });
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addMedicine({
      name: name.trim(),
      dosage: dosage.trim() || '1 tablet',
      form,
      timeOfDay,
      scheduledTime: scheduledTime.trim() || '08:00 AM',
      instruction,
      prescribedBy: prescribedBy.trim() || 'Self-tracked',
      purpose: purpose.trim() || 'Daily wellness',
      remainingUnits: Number(totalUnits) || 30,
      totalUnits: Number(totalUnits) || 30,
      accentColor,
    });
    setName('');
    setPurpose('');
    setModalOpen(false);
  };

  return (
    <div className="animate-fade-up space-y-6">
      {/* Top Adherence Overview Strip */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-5 rounded-[28px] bg-gradient-to-br from-[#0B3B3C] via-[#0F5252] to-[#136563] p-6 text-white shadow-lg shadow-teal-950/10 sm:flex-row sm:items-center lg:col-span-7">
          <div className="flex items-center gap-5">
            <ProgressRing
              value={adherencePct}
              size={92}
              strokeWidth={9}
              trackColor="rgba(255,255,255,0.18)"
              progressColor="#5EEAD4"
            >
              <span className="font-display text-xl font-extrabold text-white tabular-nums">
                {adherencePct}%
              </span>
              <span className="text-[10px] text-teal-200">today</span>
            </ProgressRing>
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-teal-100">
                12-Day Streak
              </span>
              <h2 className="mt-2 font-display text-xl font-bold tabular-nums">
                {takenCount} of {medicines.length} doses completed
              </h2>
              <p className="mt-1 text-xs text-teal-100/80">
                {pendingCount === 0
                  ? 'All doses logged for today — great consistency!'
                  : `${pendingCount} reminder${pendingCount > 1 ? 's' : ''} remaining today.`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 sm:flex-col">
            <button
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-white px-4 py-2.5 text-xs font-semibold text-[#0B3B3C] shadow-xs hover:bg-teal-50 transition cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Medicine
            </button>
            <button
              onClick={handleTestReminder}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-white/15 px-4 py-2.5 text-xs font-semibold text-white ring-1 ring-white/25 hover:bg-white/25 transition cursor-pointer"
            >
              <BellRing className="h-3.5 w-3.5" />
              Preview Alert
            </button>
          </div>
        </div>

        {/* Weekly Adherence Calendar */}
        <div className="flex flex-col justify-between rounded-[28px] border border-[#E2E9E6] bg-white p-5 shadow-2xs lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-slate-900">7-Day Consistency</h3>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              94% avg
            </span>
          </div>
          <div className="mt-4 grid grid-cols-7 gap-2 text-center">
            {WEEKLY_ADHERENCE_DAYS.map((d, idx) => {
              const isToday = idx === 6;
              const pct = isToday ? adherencePct : d.pct;
              return (
                <div key={d.day} className="flex flex-col items-center gap-1.5">
                  <div className="relative flex h-16 w-full max-w-[36px] items-end overflow-hidden rounded-xl bg-[#EDF2F0] p-1">
                    <div
                      className={`w-full rounded-lg transition-all duration-700 ${
                        isToday
                          ? 'bg-[#0F5252]'
                          : pct === 100
                          ? 'bg-emerald-500'
                          : 'bg-amber-400'
                      }`}
                      style={{ height: `${Math.max(14, pct)}%` }}
                    />
                  </div>
                  <span
                    className={`text-[10px] font-semibold ${
                      isToday ? 'text-[#0F5252]' : 'text-slate-400'
                    }`}
                  >
                    {d.day}
                  </span>
                </div>
              );
            })}
          </div>
          {lowStockCount > 0 && (
            <div className="mt-4 flex items-center gap-2 rounded-2xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>
                <strong>{lowStockCount}</strong> medicine{lowStockCount > 1 ? 's are' : ' is'}{' '}
                running low (&le;7 units left).
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Filter Pills */}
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

      {/* Grouped Daily Schedule */}
      <div className="space-y-5">
        {PERIODS.map((period) => {
          const items = filtered.filter((m) => m.timeOfDay === period.key);
          if (items.length === 0) return null;
          const Icon = period.icon;
          return (
            <section
              key={period.key}
              className="rounded-[26px] border border-[#E2E9E6] bg-white p-5 shadow-2xs"
            >
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-800">
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <h3 className="font-display text-sm font-bold text-slate-900">
                      {period.label}
                    </h3>
                    <p className="text-[11px] text-slate-400">{period.range}</p>
                  </div>
                </div>
                <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                  {items.filter((m) => m.status === 'taken').length}/{items.length} done
                </span>
              </div>

              <div className="space-y-3">
                {items.map((med) => {
                  const isTaken = med.status === 'taken';
                  const isSnoozed = med.status === 'snoozed';
                  const isSkipped = med.status === 'skipped';
                  const stockPct = Math.round((med.remainingUnits / med.totalUnits) * 100);
                  const isLow = med.remainingUnits <= 7;

                  return (
                    <div
                      key={med.id}
                      className={`flex flex-col gap-3 rounded-2xl border p-4 transition sm:flex-row sm:items-center sm:justify-between ${
                        isTaken
                          ? 'border-emerald-200/80 bg-emerald-50/40'
                          : isSnoozed
                          ? 'border-amber-200 bg-amber-50/40'
                          : isSkipped
                          ? 'border-slate-200 bg-slate-50 opacity-75'
                          : 'border-[#E2E9E6] bg-[#FAFBFB] hover:border-teal-300'
                      }`}
                    >
                      <div className="flex items-start gap-3.5 min-w-0 flex-1">
                        <div
                          className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-xs"
                          style={{ backgroundColor: isTaken ? '#10B981' : med.accentColor }}
                        >
                          {isTaken ? <Check className="h-5 w-5" strokeWidth={2.8} /> : <Pill className="h-5 w-5" />}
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
                            <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200 tabular-nums">
                              {med.scheduledTime}
                            </span>
                            {isSnoozed && (
                              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                                Snoozed 15m
                              </span>
                            )}
                            {isSkipped && (
                              <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                                Skipped
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {med.dosage} · {med.form} · <strong className="text-slate-700">{med.instruction}</strong>
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-400">
                            {med.purpose} · Prescribed by {med.prescribedBy}
                          </p>

                          {/* Refill bar */}
                          <div className="mt-2.5 flex flex-wrap items-center gap-3">
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-200">
                                <div
                                  className={`h-full rounded-full ${
                                    isLow ? 'bg-rose-500' : 'bg-teal-600'
                                  }`}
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
                                className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700 hover:bg-rose-100 transition cursor-pointer"
                              >
                                <RefreshCw className="h-2.5 w-2.5" /> Mark Refilled
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Controls */}
                      <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                        {!isTaken ? (
                          <>
                            <button
                              onClick={() => setMedicineStatus(med.id, 'taken')}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F5252] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0B3B3C] transition cursor-pointer"
                            >
                              <Check className="h-3.5 w-3.5" /> Take
                            </button>
                            <button
                              onClick={() => setMedicineStatus(med.id, 'snoozed')}
                              className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 transition cursor-pointer"
                              title="Snooze 15 min"
                            >
                              <Clock className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => setMedicineStatus(med.id, 'skipped')}
                              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 transition cursor-pointer"
                              title="Skip dose"
                            >
                              <SkipForward className="h-3.5 w-3.5" />
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => setMedicineStatus(med.id, 'pending')}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 transition cursor-pointer"
                          >
                            <RotateCcw className="h-3.5 w-3.5" /> Undo ({med.lastActionAt})
                          </button>
                        )}
                        <button
                          onClick={() => deleteMedicine(med.id)}
                          className="rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
                          aria-label={`Remove ${med.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}

        {filtered.length === 0 && (
          <div className="rounded-[26px] border border-dashed border-slate-300 bg-white py-14 text-center text-sm text-slate-500">
            No medicines match this filter.
          </div>
        )}
      </div>

      {/* Add Medicine Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-xs"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleAddSubmit}
            onClick={(e) => e.stopPropagation()}
            className="animate-scale-in w-full max-w-lg rounded-[28px] bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Add Medicine Reminder
                </h3>
                <p className="text-xs text-slate-500">
                  Saved locally to your daily intake schedule
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700">Medicine Name *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Vitamin B12 Methylcobalamin"
                  className="mt-1 h-10 w-full rounded-xl border border-[#DCE6E3] bg-[#F8FBFA] px-3 text-sm focus:border-teal-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Dosage</label>
                <input
                  value={dosage}
                  onChange={(e) => setDosage(e.target.value)}
                  placeholder="e.g., 500 mcg"
                  className="mt-1 h-10 w-full rounded-xl border border-[#DCE6E3] bg-[#F8FBFA] px-3 text-sm focus:border-teal-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Form</label>
                <select
                  value={form}
                  onChange={(e) => setForm(e.target.value as Medicine['form'])}
                  className="mt-1 h-10 w-full rounded-xl border border-[#DCE6E3] bg-[#F8FBFA] px-3 text-sm focus:outline-none"
                >
                  <option>Tablet</option>
                  <option>Capsule</option>
                  <option>Syrup</option>
                  <option>Drops</option>
                  <option>Inhaler</option>
                  <option>Injection</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Time of Day</label>
                <select
                  value={timeOfDay}
                  onChange={(e) => setTimeOfDay(e.target.value as TimeOfDaySlot)}
                  className="mt-1 h-10 w-full rounded-xl border border-[#DCE6E3] bg-[#F8FBFA] px-3 text-sm focus:outline-none"
                >
                  <option>Morning</option>
                  <option>Afternoon</option>
                  <option>Evening</option>
                  <option>Bedtime</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Scheduled Time</label>
                <input
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  placeholder="08:30 AM"
                  className="mt-1 h-10 w-full rounded-xl border border-[#DCE6E3] bg-[#F8FBFA] px-3 font-mono text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Intake Instruction</label>
                <select
                  value={instruction}
                  onChange={(e) => setInstruction(e.target.value as Medicine['instruction'])}
                  className="mt-1 h-10 w-full rounded-xl border border-[#DCE6E3] bg-[#F8FBFA] px-3 text-sm focus:outline-none"
                >
                  <option>After meal</option>
                  <option>Before meal</option>
                  <option>With meal</option>
                  <option>Empty stomach</option>
                  <option>With water</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Pack Quantity</label>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={totalUnits}
                  onChange={(e) => setTotalUnits(Number(e.target.value))}
                  className="mt-1 h-10 w-full rounded-xl border border-[#DCE6E3] bg-[#F8FBFA] px-3 text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Prescribed By</label>
                <input
                  value={prescribedBy}
                  onChange={(e) => setPrescribedBy(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[#DCE6E3] bg-[#F8FBFA] px-3 text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Purpose</label>
                <input
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="e.g., Energy & immunity"
                  className="mt-1 h-10 w-full rounded-xl border border-[#DCE6E3] bg-[#F8FBFA] px-3 text-sm focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700">Badge Color</label>
                <div className="mt-1.5 flex gap-2.5">
                  {ACCENTS.map((c) => (
                    <button
                      type="button"
                      key={c}
                      onClick={() => setAccentColor(c)}
                      className={`h-7 w-7 rounded-full transition cursor-pointer ${
                        accentColor === c ? 'ring-2 ring-offset-2 ring-slate-700 scale-110' : ''
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-2xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-2xl bg-[#0F5252] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0B3B3C] cursor-pointer"
              >
                Save Reminder
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
