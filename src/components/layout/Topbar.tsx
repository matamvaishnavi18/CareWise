import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Bell,
  Plus,
  CheckCheck,
  CalendarClock,
  Pill,
  FileBarChart2,
  ClipboardList,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { ViewRoute } from '../../types';
import { getGreeting } from '../../utils/storage';

const VIEW_META: Record<ViewRoute, { title: string; subtitle: string }> = {
  overview: {
    title: 'Overview',
    subtitle: 'Your live health status at a glance',
  },
  doctors: {
    title: 'Find Doctors',
    subtitle: 'Available in-clinic specialists with automated pre-visit reminders',
  },
  booking: {
    title: 'Slot Booking',
    subtitle: 'Book a clinic slot by crowd level and verify with OTP',
  },
  medicines: {
    title: 'Medicine Alerts',
    subtitle: 'Schedule dose times with meal reminders and stock tracking',
  },
  reports: {
    title: 'Report Analysis',
    subtitle: 'Upload any lab report for clear insights and Ask AI guidance',
  },
  prescriptions: {
    title: 'Prescription Vault',
    subtitle: 'Store digital prescriptions and sync medicines easily',
  },
};

export const Topbar: React.FC = () => {
  const {
    activeView,
    navigateToSection,
    profile,
    currentUser,
    signOut,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    setSearchOpen,
    isBookingRestricted,
  } = useApp();
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const meta = VIEW_META[activeView];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const iconForType = (type: string) => {
    if (type === 'queue') return <CalendarClock className="h-4 w-4 text-teal-700" />;
    if (type === 'medicine') return <Pill className="h-4 w-4 text-amber-600" />;
    if (type === 'report') return <FileBarChart2 className="h-4 w-4 text-sky-600" />;
    return <ClipboardList className="h-4 w-4 text-emerald-600" />;
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E2E9E6]/85 bg-[#F4F7F6]/90 px-4 py-3.5 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {/* Mobile Brand Logo */}
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0F5252] lg:hidden">
            <svg viewBox="0 0 36 36" className="h-5 w-5" aria-hidden="true">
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
          <div className="min-w-0">
            <h1 className="truncate font-display text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
              {activeView === 'overview'
                ? `${getGreeting()}, ${(currentUser?.name || profile.name).split(' ')[0]}`
                : meta.title}
            </h1>
            <p className="hidden truncate text-xs text-slate-500 sm:block">{meta.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Universal Search Button */}
          <button
            onClick={() => setSearchOpen(true)}
            className="flex h-10 items-center gap-2 rounded-2xl border border-[#DCE6E3] bg-white px-3 text-sm text-slate-400 shadow-2xs transition hover:border-teal-300 hover:text-slate-600 sm:w-52 md:w-60 cursor-pointer"
          >
            <Search className="h-4 w-4 shrink-0" />
            <span className="hidden flex-1 text-left sm:inline truncate">
              {activeView === 'medicines' ? 'Search medicine' : 'Search CareSync-AI...'}
            </span>
            <kbd className="hidden rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 md:inline">
              ⌘K
            </kbd>
          </button>

          {/* Notifications — visible across all modules */}
          <div className="relative" ref={popoverRef}>
            <button
              onClick={() => setNotifOpen((prev) => !prev)}
              className="relative flex h-10 w-10 items-center justify-center rounded-2xl border border-[#DCE6E3] bg-white text-slate-600 shadow-2xs transition hover:border-teal-300 hover:text-teal-800 cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="h-[18px] w-[18px]" />
              {unreadCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-rose-500 px-1 font-mono text-[10px] font-bold text-white ring-2 ring-[#F4F7F6]">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="animate-scale-in fixed right-4 left-4 top-16 z-40 overflow-hidden rounded-3xl border border-[#DCE6E3] bg-white shadow-2xl sm:absolute sm:left-auto sm:right-0 sm:top-12 sm:w-96">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                  <span className="font-display text-sm font-bold text-slate-900">
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllNotificationsRead}
                      className="flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-900 cursor-pointer"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                  {notifications.map((n) => (
                    <button
                      key={n.id}
                      onClick={() => {
                        markNotificationRead(n.id);
                        if (n.targetView) navigateToSection(n.targetView);
                        setNotifOpen(false);
                      }}
                      className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-slate-50 cursor-pointer ${
                        n.read ? 'opacity-70' : 'bg-teal-50/35'
                      }`}
                    >
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white shadow-2xs ring-1 ring-slate-100">
                        {iconForType(n.type)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-xs font-semibold text-slate-900">{n.title}</p>
                          <span className="shrink-0 text-[10px] text-slate-400">
                            {n.timeLabel}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500 leading-relaxed">{n.message}</p>
                      </div>
                      {!n.read && (
                        <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-teal-600" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Primary Book Slot CTA — visible across all modules */}
          <button
            onClick={() => navigateToSection('booking')}
            disabled={isBookingRestricted}
            className="flex h-10 items-center gap-1.5 rounded-2xl bg-[#0F5252] px-3.5 text-sm font-semibold text-white shadow-sm shadow-teal-900/20 transition hover:bg-[#0B3B3C] disabled:opacity-50 active:scale-[0.98] sm:px-4 cursor-pointer"
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">
              {isBookingRestricted ? 'Restricted' : 'Book Slot'}
            </span>
          </button>

          {/* Account Menu / Mobile Sign Out */}
          <div className="relative" ref={accountRef}>
            <button
              onClick={() => setAccountOpen((prev) => !prev)}
              className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#DCE6E3] bg-teal-100 font-display text-xs font-bold text-teal-900 shadow-2xs transition hover:border-teal-400 cursor-pointer"
              aria-label="Account menu"
            >
              {(currentUser?.name || profile.name)
                .split(' ')
                .map((p) => p[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </button>
            {accountOpen && (
              <div className="animate-scale-in absolute right-0 top-12 z-40 w-64 overflow-hidden rounded-3xl border border-[#DCE6E3] bg-white p-2 shadow-2xl">
                <div className="rounded-2xl bg-[#F4F8F7] p-3">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {currentUser?.name || profile.name}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {currentUser?.email}
                    {currentUser?.age ? ` · Age ${currentUser.age}` : ''}
                  </p>
                  <p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-teal-800 ring-1 ring-slate-200">
                    <ShieldCheck className="h-3 w-3 text-emerald-600" />
                    {currentUser?.memberId || profile.memberId}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setAccountOpen(false);
                    signOut();
                  }}
                  className="mt-1 flex w-full items-center gap-2 rounded-2xl px-3 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
