import React, { useMemo, useRef, useState } from 'react';
import {
  Search,
  Plus,
  ShieldCheck,
  LayoutGrid,
  List,
  Pill,
  Printer,
  Trash2,
  X,
  UploadCloud,
  Calendar,
  HeartPulse,
  Phone,
  Edit3,
  Check,
  Sparkles,
  FileImage,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Prescription, PrescriptionMedicine, TimeOfDaySlot } from '../../types';
import { formatLongDate, getLocalIsoDate, makeId } from '../../utils/storage';

export const PrescriptionsView: React.FC = () => {
  const {
    prescriptions,
    profile,
    addPrescription,
    deletePrescription,
    syncPrescriptionToReminders,
    updateProfile,
  } = useApp();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | Prescription['status']>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedRx, setSelectedRx] = useState<Prescription | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [editingEmergency, setEditingEmergency] = useState(false);

  // Emergency form
  const [bloodGroup, setBloodGroup] = useState(profile.bloodGroup);
  const [allergiesText, setAllergiesText] = useState(profile.allergies.join(', '));
  const [contactName, setContactName] = useState(profile.emergencyContactName);
  const [contactPhone, setContactPhone] = useState(profile.emergencyContactPhone);

  // Upload Rx form
  const [rxDoctor, setRxDoctor] = useState('');
  const [rxSpecialty, setRxSpecialty] = useState('General Physician');
  const [rxClinic, setRxClinic] = useState('');
  const [rxDate, setRxDate] = useState(getLocalIsoDate(0));
  const [rxDiagnosis, setRxDiagnosis] = useState('');
  const [rxNotes, setRxNotes] = useState('');
  const [rxMedName, setRxMedName] = useState('');
  const [rxMedDose, setRxMedDose] = useState('1 tablet');
  const [rxMedSlot, setRxMedSlot] = useState<TimeOfDaySlot>('Morning');
  const [rxFileName, setRxFileName] = useState('');
  const [rxPreviewUrl, setRxPreviewUrl] = useState<string | undefined>(undefined);
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return prescriptions.filter((rx) => {
      if (statusFilter !== 'all' && rx.status !== statusFilter) return false;
      if (
        q &&
        !rx.diagnosis.toLowerCase().includes(q) &&
        !rx.doctorName.toLowerCase().includes(q) &&
        !rx.rxNumber.toLowerCase().includes(q) &&
        !rx.clinic.toLowerCase().includes(q) &&
        !rx.medicines.some((m) => m.name.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [prescriptions, query, statusFilter]);

  const handleFileChange = (file?: File) => {
    if (!file) return;
    setRxFileName(file.name);
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => setRxPreviewUrl(String(reader.result));
      reader.readAsDataURL(file);
    } else {
      setRxPreviewUrl(undefined);
    }
  };

  const handleSaveRx = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rxDoctor.trim() || !rxDiagnosis.trim()) return;
    const meds: PrescriptionMedicine[] = rxMedName.trim()
      ? [
          {
            name: rxMedName.trim(),
            dosage: rxMedDose.trim() || '1 tablet',
            frequency: 'Once daily',
            timeOfDay: rxMedSlot,
            scheduledTime:
              rxMedSlot === 'Morning'
                ? '08:00 AM'
                : rxMedSlot === 'Afternoon'
                ? '01:30 PM'
                : rxMedSlot === 'Evening'
                ? '06:00 PM'
                : '09:30 PM',
            instruction: 'After meal',
            duration: '30 days',
          },
        ]
      : [];

    const newRx: Prescription = {
      id: makeId('rx'),
      rxNumber: `RX-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`,
      doctorName: rxDoctor.trim().startsWith('Dr.') ? rxDoctor.trim() : `Dr. ${rxDoctor.trim()}`,
      specialty: rxSpecialty,
      clinic: rxClinic.trim() || 'Uploaded Record',
      date: rxDate,
      diagnosis: rxDiagnosis.trim(),
      status: 'active',
      notes: rxNotes.trim() || 'Stored manually in your personal PulseSlot vault.',
      verified: false,
      fileName: rxFileName || undefined,
      previewDataUrl: rxPreviewUrl,
      medicines: meds,
    };
    addPrescription(newRx);
    setUploadOpen(false);
    setRxDoctor('');
    setRxClinic('');
    setRxDiagnosis('');
    setRxNotes('');
    setRxMedName('');
    setRxFileName('');
    setRxPreviewUrl(undefined);
  };

  const saveEmergency = () => {
    updateProfile({
      bloodGroup: bloodGroup.trim() || 'O+',
      allergies: allergiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      emergencyContactName: contactName.trim(),
      emergencyContactPhone: contactPhone.trim(),
    });
    setEditingEmergency(false);
  };

  const statusBadge = (status: Prescription['status']) => {
    if (status === 'active')
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (status === 'refill-soon')
      return 'bg-amber-50 text-amber-800 border-amber-200';
    return 'bg-slate-100 text-slate-600 border-slate-200';
  };

  return (
    <div className="animate-fade-up space-y-6">
      {/* Emergency Medical Card Banner */}
      <div className="bg-grid-soft rounded-[28px] bg-gradient-to-br from-[#0B3B3C] via-[#0F5252] to-[#136563] p-5 text-white shadow-lg shadow-teal-950/10 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 text-teal-200">
              <HeartPulse className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold">Emergency Health Card</h2>
              <p className="text-xs text-teal-100/80">
                Always ready alongside your prescriptions · Member ID {profile.memberId}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            {editingEmergency ? (
              <button
                onClick={saveEmergency}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-400 px-3.5 py-2 text-xs font-bold text-emerald-950 hover:bg-emerald-300 cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" /> Save Card
              </button>
            ) : (
              <button
                onClick={() => setEditingEmergency(true)}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-white/15 px-3.5 py-2 text-xs font-semibold text-white ring-1 ring-white/25 hover:bg-white/25 cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" /> Edit
              </button>
            )}
            <button
              onClick={() => setUploadOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-white px-4 py-2 text-xs font-semibold text-[#0B3B3C] hover:bg-teal-50 cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Store Prescription
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-white/10 p-3.5 ring-1 ring-white/15">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-teal-200">
              Blood Group
            </p>
            {editingEmergency ? (
              <input
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="mt-1 w-full rounded-lg bg-white/20 px-2 py-1 text-sm font-bold text-white focus:outline-none"
              />
            ) : (
              <p className="mt-1 font-display text-2xl font-extrabold">{profile.bloodGroup}</p>
            )}
          </div>

          <div className="rounded-2xl bg-white/10 p-3.5 ring-1 ring-white/15">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-teal-200">
              Known Allergies
            </p>
            {editingEmergency ? (
              <input
                value={allergiesText}
                onChange={(e) => setAllergiesText(e.target.value)}
                className="mt-1 w-full rounded-lg bg-white/20 px-2 py-1 text-xs text-white focus:outline-none"
              />
            ) : (
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {profile.allergies.length > 0 ? (
                  profile.allergies.map((al) => (
                    <span
                      key={al}
                      className="rounded-full bg-rose-400/25 px-2.5 py-0.5 text-xs font-semibold text-rose-100"
                    >
                      {al}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-teal-100">None reported</span>
                )}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-white/10 p-3.5 ring-1 ring-white/15">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-teal-200">
              Emergency Contact
            </p>
            {editingEmergency ? (
              <div className="mt-1 space-y-1">
                <input
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full rounded-lg bg-white/20 px-2 py-1 text-xs text-white focus:outline-none"
                />
                <input
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full rounded-lg bg-white/20 px-2 py-1 font-mono text-xs text-white focus:outline-none"
                />
              </div>
            ) : (
              <>
                <p className="mt-1 text-sm font-bold">{profile.emergencyContactName}</p>
                <p className="mt-0.5 flex items-center gap-1 font-mono text-xs text-teal-200">
                  <Phone className="h-3 w-3" /> {profile.emergencyContactPhone}
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-col gap-3 rounded-[24px] border border-[#E2E9E6] bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by doctor, diagnosis, medicine, or Rx#..."
            className="h-10 w-full rounded-2xl border border-[#DCE6E3] bg-[#F8FBFA] pl-10 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'active', label: 'Active' },
              { id: 'refill-soon', label: 'Refill Soon' },
              { id: 'completed', label: 'Completed' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              onClick={() => setStatusFilter(f.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                statusFilter === f.id
                  ? 'bg-[#0F5252] text-white'
                  : 'bg-[#F0F4F3] text-slate-600 hover:bg-teal-50'
              }`}
            >
              {f.label}
            </button>
          ))}

          <div className="ml-1 inline-flex rounded-xl border border-[#DCE6E3] bg-[#F8FBFA] p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`rounded-lg p-1.5 cursor-pointer ${
                viewMode === 'grid' ? 'bg-white text-teal-800 shadow-2xs' : 'text-slate-400'
              }`}
              aria-label="Grid view"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`rounded-lg p-1.5 cursor-pointer ${
                viewMode === 'list' ? 'bg-white text-teal-800 shadow-2xs' : 'text-slate-400'
              }`}
              aria-label="List view"
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Prescriptions Grid / List */}
      {filtered.length === 0 ? (
        <div className="rounded-[26px] border border-dashed border-slate-300 bg-white py-14 text-center text-sm text-slate-500">
          No prescriptions found matching your search.
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filtered.map((rx) => (
            <article
              key={rx.id}
              onClick={() => setSelectedRx(rx)}
              className="group flex flex-col justify-between rounded-[26px] border border-[#E2E9E6] bg-white p-5 shadow-2xs transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-lg hover:shadow-teal-950/5 cursor-pointer"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#0F5252]">
                      {rx.rxNumber}
                    </span>
                    {rx.verified && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-800">
                        <ShieldCheck className="h-3 w-3" /> Verified
                      </span>
                    )}
                    {rx.previewDataUrl && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700">
                        <FileImage className="h-3 w-3" /> Scan
                      </span>
                    )}
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${statusBadge(
                      rx.status
                    )}`}
                  >
                    {rx.status === 'refill-soon'
                      ? 'Refill Soon'
                      : rx.status === 'active'
                      ? 'Active'
                      : 'Completed'}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-base font-bold text-slate-900 group-hover:text-teal-800 transition">
                  {rx.diagnosis}
                </h3>
                <p className="mt-0.5 text-xs font-medium text-teal-700">
                  {rx.doctorName} · {rx.specialty}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500">
                  <Calendar className="h-3 w-3" /> {formatLongDate(rx.date)} · {rx.clinic}
                </p>

                {rx.medicines.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {rx.medicines.map((m, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#F4F8F7] px-2.5 py-1 text-[11px] font-medium text-slate-700"
                      >
                        <Pill className="h-3 w-3 text-teal-700" />
                        {m.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    syncPrescriptionToReminders(rx);
                  }}
                  disabled={rx.medicines.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-900 hover:bg-[#0F5252] hover:text-white disabled:opacity-40 transition cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Sync to Reminders
                </button>
                <div className="flex items-center gap-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedRx(rx);
                    }}
                    className="rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    Open Rx
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deletePrescription(rx.id);
                    }}
                    className="rounded-xl p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    aria-label="Delete prescription"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-[26px] border border-[#E2E9E6] bg-white divide-y divide-slate-100 shadow-2xs">
          {filtered.map((rx) => (
            <div
              key={rx.id}
              onClick={() => setSelectedRx(rx)}
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-teal-50/40 transition cursor-pointer"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#0F5252]">{rx.rxNumber}</span>
                  <span className="text-sm font-bold text-slate-900 truncate">{rx.diagnosis}</span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  {rx.doctorName} · {formatLongDate(rx.date)} · {rx.medicines.length} medicines
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${statusBadge(
                    rx.status
                  )}`}
                >
                  {rx.status === 'refill-soon'
                    ? 'Refill Soon'
                    : rx.status === 'active'
                    ? 'Active'
                    : 'Completed'}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    syncPrescriptionToReminders(rx);
                  }}
                  className="rounded-xl bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-900 hover:bg-teal-100 cursor-pointer"
                >
                  Sync Meds
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Printable Prescription Detail Modal */}
      {selectedRx && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          onClick={() => setSelectedRx(null)}
        >
          <div
            className="animate-scale-in max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[28px] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div id="printable-rx" className="p-6 sm:p-8 space-y-6">
              {/* Rx Header */}
              <div className="flex items-start justify-between border-b-2 border-[#0F5252]/15 pb-5">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F5252] font-display text-xl font-extrabold text-teal-200">
                    ℞
                  </div>
                  <div>
                    <p className="font-display text-lg font-bold text-slate-900">
                      {selectedRx.doctorName}
                    </p>
                    <p className="text-xs font-semibold text-teal-700">{selectedRx.specialty}</p>
                    <p className="text-xs text-slate-500">{selectedRx.clinic}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <div className="text-right">
                    <p className="font-mono text-xs font-bold text-slate-900">
                      {selectedRx.rxNumber}
                    </p>
                    <p className="text-[11px] text-slate-500">{formatLongDate(selectedRx.date)}</p>
                  </div>
                  <button
                    onClick={() => setSelectedRx(null)}
                    className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 print:hidden cursor-pointer"
                  >
                    <X className="h-4.5 w-4.5" />
                  </button>
                </div>
              </div>

              {/* Patient & Diagnosis */}
              <div className="grid grid-cols-2 gap-4 rounded-2xl bg-[#F6F9F8] p-4 text-xs sm:grid-cols-3">
                <div>
                  <span className="text-slate-400">Patient</span>
                  <p className="font-semibold text-slate-900">{profile.name}</p>
                  <p className="text-slate-500">
                    {profile.age} yrs · {profile.gender} · {profile.bloodGroup}
                  </p>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-400">Diagnosis / Assessment</span>
                  <p className="font-display text-sm font-bold text-slate-900">
                    {selectedRx.diagnosis}
                  </p>
                </div>
              </div>

              {/* Medicines Table */}
              <div>
                <h4 className="font-display text-sm font-bold text-slate-900">
                  Prescribed Medications
                </h4>
                {selectedRx.medicines.length > 0 ? (
                  <div className="mt-2.5 overflow-x-auto rounded-2xl border border-slate-200">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#F4F7F6] text-[11px] uppercase tracking-wider text-slate-500">
                        <tr>
                          <th className="px-4 py-2.5 font-semibold">Medicine</th>
                          <th className="px-4 py-2.5 font-semibold">Dosage</th>
                          <th className="px-4 py-2.5 font-semibold">Schedule</th>
                          <th className="px-4 py-2.5 font-semibold">Duration</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selectedRx.medicines.map((m, i) => (
                          <tr key={i}>
                            <td className="px-4 py-3 font-semibold text-slate-900">{m.name}</td>
                            <td className="px-4 py-3 text-slate-600">{m.dosage}</td>
                            <td className="px-4 py-3 text-slate-600">
                              {m.timeOfDay} ({m.scheduledTime}) · {m.instruction}
                            </td>
                            <td className="px-4 py-3 font-mono text-slate-500">{m.duration}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-slate-500">
                    No structured medicine lines added yet.
                  </p>
                )}
              </div>

              {/* Clinical Notes */}
              <div className="rounded-2xl border border-slate-100 bg-[#FAFBFB] p-4 text-xs">
                <p className="font-semibold text-slate-800">Doctor’s Instructions</p>
                <p className="mt-1 leading-relaxed text-slate-600">{selectedRx.notes}</p>
                {selectedRx.followUpDate && (
                  <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-0.5 font-semibold text-teal-800">
                    <Calendar className="h-3 w-3" /> Follow-up around{' '}
                    {formatLongDate(selectedRx.followUpDate)}
                  </p>
                )}
              </div>

              {/* Uploaded Scan Preview */}
              {selectedRx.previewDataUrl && (
                <div>
                  <p className="mb-2 text-xs font-semibold text-slate-700">
                    Attached Prescription Scan ({selectedRx.fileName})
                  </p>
                  <img
                    src={selectedRx.previewDataUrl}
                    alt="Uploaded prescription scan"
                    className="max-h-72 w-full rounded-2xl border border-slate-200 object-contain bg-slate-50"
                  />
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-[#F8FBFA] px-6 py-4 print:hidden">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" /> Print / Save PDF
              </button>
              <button
                onClick={() => syncPrescriptionToReminders(selectedRx)}
                disabled={selectedRx.medicines.length === 0}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-[#0F5252] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0B3B3C] disabled:opacity-40 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" /> Sync All to Medicine Reminders
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload / Store Prescription Modal */}
      {uploadOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-xs"
          onClick={() => setUploadOpen(false)}
        >
          <form
            onSubmit={handleSaveRx}
            onClick={(e) => e.stopPropagation()}
            className="animate-scale-in max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[28px] bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Store a Prescription
                </h3>
                <p className="text-xs text-slate-500">
                  Upload a photo/PDF and add quick searchable details
                </p>
              </div>
              <button
                type="button"
                onClick={() => setUploadOpen(false)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div
              onClick={() => fileRef.current?.click()}
              className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#C8D8D3] bg-[#F8FBFA] p-5 text-center hover:border-teal-400 transition"
            >
              <input
                ref={fileRef}
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                onChange={(e) => handleFileChange(e.target.files?.[0])}
              />
              {rxPreviewUrl ? (
                <img
                  src={rxPreviewUrl}
                  alt="Preview"
                  className="max-h-32 rounded-xl object-contain"
                />
              ) : (
                <>
                  <UploadCloud className="h-6 w-6 text-teal-700" />
                  <p className="mt-1.5 text-xs font-semibold text-slate-800">
                    {rxFileName || 'Tap to attach prescription photo or PDF (optional)'}
                  </p>
                  <p className="text-[11px] text-slate-400">Stored locally in your browser</p>
                </>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-700">Doctor Name *</label>
                <input
                  required
                  value={rxDoctor}
                  onChange={(e) => setRxDoctor(e.target.value)}
                  placeholder="Dr. Ananya Sharma"
                  className="mt-1 h-10 w-full rounded-xl border border-[#DCE6E3] bg-[#F8FBFA] px-3 text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Specialty</label>
                <input
                  value={rxSpecialty}
                  onChange={(e) => setRxSpecialty(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[#DCE6E3] bg-[#F8FBFA] px-3 text-sm focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700">Diagnosis / Reason *</label>
                <input
                  required
                  value={rxDiagnosis}
                  onChange={(e) => setRxDiagnosis(e.target.value)}
                  placeholder="e.g., Seasonal Sinusitis"
                  className="mt-1 h-10 w-full rounded-xl border border-[#DCE6E3] bg-[#F8FBFA] px-3 text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Clinic</label>
                <input
                  value={rxClinic}
                  onChange={(e) => setRxClinic(e.target.value)}
                  placeholder="City Care Clinic"
                  className="mt-1 h-10 w-full rounded-xl border border-[#DCE6E3] bg-[#F8FBFA] px-3 text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Date</label>
                <input
                  type="date"
                  value={rxDate}
                  onChange={(e) => setRxDate(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[#DCE6E3] bg-[#F8FBFA] px-3 text-sm focus:outline-none"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-[#F4F8F7] p-3.5 space-y-2.5">
              <p className="text-xs font-semibold text-slate-700">
                Optional: Tag primary medicine for 1-click reminder sync
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <input
                  value={rxMedName}
                  onChange={(e) => setRxMedName(e.target.value)}
                  placeholder="Medicine name"
                  className="h-9 rounded-xl border border-[#DCE6E3] bg-white px-2.5 text-xs focus:outline-none"
                />
                <input
                  value={rxMedDose}
                  onChange={(e) => setRxMedDose(e.target.value)}
                  placeholder="1 tablet"
                  className="h-9 rounded-xl border border-[#DCE6E3] bg-white px-2.5 text-xs focus:outline-none"
                />
                <select
                  value={rxMedSlot}
                  onChange={(e) => setRxMedSlot(e.target.value as TimeOfDaySlot)}
                  className="h-9 rounded-xl border border-[#DCE6E3] bg-white px-2.5 text-xs focus:outline-none"
                >
                  <option>Morning</option>
                  <option>Afternoon</option>
                  <option>Evening</option>
                  <option>Bedtime</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">Notes</label>
              <textarea
                rows={2}
                value={rxNotes}
                onChange={(e) => setRxNotes(e.target.value)}
                placeholder="Dosage reminders, follow-up instructions..."
                className="mt-1 w-full rounded-xl border border-[#DCE6E3] bg-[#F8FBFA] p-3 text-xs focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setUploadOpen(false)}
                className="rounded-2xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-2xl bg-[#0F5252] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0B3B3C] cursor-pointer"
              >
                Save to Vault
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
