import React from 'react';
import {
  LayoutDashboard,
  Stethoscope,
  CalendarClock,
  Pill,
  FileBarChart2,
  ClipboardList,
  ShieldCheck,
  Mail,
  LogOut,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { ViewRoute } from '../../types';

interface NavItem {
  id: ViewRoute;
  label: string;
  icon: React.FC<{ className?: string }>;
  badge?: number;
}

export const Sidebar: React.FC = () => {
  const {
    activeView,
    navigateToSection,
    bookings,
    medicines,
    profile,
    currentUser,
    signOut,
    setOtpModalBooking,
    getDoctorById,
  } = useApp();

  const activeLiveBooking = bookings.find(
    (b) => b.status === 'active' || b.status === 'checked-in' || b.status === 'your-turn'
  );
  const pendingMeds = medicines.filter((m) => m.status === 'pending').length;
  const activeDoctor = activeLiveBooking ? getDoctorById(activeLiveBooking.doctorId) : undefined;

  const navItems: NavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'doctors', label: 'Find Doctors', icon: Stethoscope },
    { id: 'booking', label: 'Slot Booking', icon: CalendarClock },
    { id: 'medicines', label: 'Medicine Alerts', icon: Pill, badge: pendingMeds || undefined },
    { id: 'reports', label: 'Report Analysis', icon: FileBarChart2 },
    { id: 'prescriptions', label: 'Prescription Vault', icon: ClipboardList },
  ];

  return (
    <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:w-[264px] lg:flex-col border-r border-[#E2E9E6] bg-white px-4 py-5">
      {/* Brand mark */}
      <button
        onClick={() => navigateToSection('overview')}
        className="flex items-center gap-3 px-2 text-left cursor-pointer group"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0F5252] shadow-md shadow-teal-900/15 transition-transform group-hover:scale-105">
          <svg viewBox="0 0 36 36" className="h-6 w-6" aria-hidden="true">
            <path
              d="M6 19h5.5l3-7.5 4.2 13 3.2-5.5H30"
              fill="none"
              stroke="#5EEAD4"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div>
          <span className="block font-display text-lg font-extrabold tracking-tight text-slate-900 leading-none">
            CareSync-AI
          </span>
          <span className="mt-1 block text-[11px] font-medium text-slate-400 leading-none">
            Skip queues. Own your health.
          </span>
        </div>
      </button>

      {/* Primary scroll navigation */}
      <nav className="mt-7 flex-1 space-y-1 overflow-y-auto" aria-label="Module navigation">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
          Care Hub
        </p>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => navigateToSection(item.id)}
              aria-current={isActive ? 'true' : undefined}
              className={`group flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#0F5252] text-white shadow-sm shadow-teal-900/15'
                  : 'text-slate-600 hover:bg-[#EDF2F0] hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={`h-[18px] w-[18px] transition-colors ${
                    isActive ? 'text-teal-200' : 'text-slate-400 group-hover:text-teal-700'
                  }`}
                />
                <span>{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-mono text-[11px] font-semibold tabular-nums ${
                    isActive ? 'bg-teal-300 text-teal-950' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Active Appointment Mini Widget (OTP kept private in email) */}
      {activeLiveBooking && (
        <button
          onClick={() => setOtpModalBooking(activeLiveBooking)}
          className="bg-grid-soft mb-4 w-full rounded-2xl bg-gradient-to-br from-[#0B3B3C] to-[#136563] p-4 text-left text-white shadow-lg shadow-teal-950/15 transition hover:-translate-y-0.5 hover:shadow-xl cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-teal-200">
              <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-emerald-300" />
              Active Visit
            </span>
            <ShieldCheck className="h-4 w-4 text-teal-200/85" />
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="font-mono text-lg font-bold tracking-tight">
              #{activeLiveBooking.token}
            </span>
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-teal-100">
              {activeLiveBooking.otpVerified || activeLiveBooking.status === 'checked-in'
                ? 'Checked In'
                : 'OTP Sent'}
            </span>
          </div>
          <p className="mt-1.5 truncate text-xs text-teal-100/85">
            {activeDoctor?.name ?? 'Clinic Slot'}
          </p>
        </button>
      )}

      {/* Patient profile chip + Sign Out */}
      <div className="flex items-center gap-3 rounded-2xl border border-[#E2E9E6] bg-[#F7FAF9] p-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-100 font-display text-xs font-bold text-teal-900">
          {(currentUser?.name || profile.name)
            .split(' ')
            .map((p) => p[0])
            .join('')
            .slice(0, 2)
            .toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-900 leading-tight">
            {currentUser?.name || profile.name}
          </p>
          <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-slate-500">
            <Mail className="h-3 w-3 shrink-0" />
            <span className="truncate">{currentUser?.email || 'patient@caresync.ai'}</span>
          </p>
        </div>
        <button
          onClick={signOut}
          title="Sign out"
          aria-label="Sign out"
          className="rounded-xl p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
};
