import React, { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { MobileNav } from './components/layout/MobileNav';
import { OverviewView } from './components/views/OverviewView';
import { DoctorsView } from './components/views/DoctorsView';
import { BookingView } from './components/views/BookingView';
import { MedicinesView } from './components/views/MedicinesView';
import { ReportsView } from './components/views/ReportsView';
import { PrescriptionsView } from './components/views/PrescriptionsView';
import { AuthView } from './components/views/AuthView';
import { DoctorDrawer } from './components/views/DoctorDrawer';
import { CommandPalette } from './components/ui/CommandPalette';
import { ToastContainer } from './components/ui/ToastContainer';
import { OtpPassModal } from './components/ui/OtpPassModal';
import type { ViewRoute } from './types';

const SECTIONS: { id: ViewRoute; title: string; subtitle: string }[] = [
  { id: 'overview', title: 'Overview', subtitle: 'Current status of your medicines, prescriptions, active visit, and missed appointments' },
  { id: 'doctors', title: 'Find Doctors', subtitle: 'In-clinic doctors near you with automatic 30 / 20 / 10-minute appointment alerts' },
  { id: 'booking', title: 'Slot Booking', subtitle: 'Choose a date and time slot by crowd level and receive an OTP on email' },
  { id: 'medicines', title: 'Medicine Alerts', subtitle: 'Set exact intake times with breakfast, lunch, or dinner reminders' },
  { id: 'reports', title: 'Report Analysis', subtitle: 'Upload a report for a simple summary and ask AI your questions' },
  { id: 'prescriptions', title: 'Prescription Vault', subtitle: 'Store and manage all your digital prescriptions in one place' },
];

const AppShell: React.FC = () => {
  const { currentUser, setActiveView } = useApp();

  // Automatic active-module highlighting using Intersection Observer
  useEffect(() => {
    if (!currentUser) return;
    const elements = SECTIONS.map((s) => document.getElementById(`section-${s.id}`)).filter(
      Boolean
    ) as HTMLElement[];

    if (elements.length === 0) return;

    const visibleRatios = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = entry.target.id.replace('section-', '');
          visibleRatios.set(id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });

        let bestId: ViewRoute | null = null;
        let bestScore = 0;

        // Favor the topmost section that meaningfully crosses into the upper reading zone
        for (const sec of SECTIONS) {
          const el = document.getElementById(`section-${sec.id}`);
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          if (rect.top <= 180 && rect.bottom > 180) {
            bestId = sec.id;
            bestScore = 100;
            break;
          }
          const ratio = visibleRatios.get(sec.id) ?? 0;
          if (ratio > bestScore) {
            bestScore = ratio;
            bestId = sec.id;
          }
        }

        if (bestId) {
          setActiveView(bestId);
        }
      },
      {
        rootMargin: '-88px 0px -35% 0px',
        threshold: [0, 0.1, 0.25, 0.5, 0.75, 1],
      }
    );

    elements.forEach((el) => observer.observe(el));

    const onScrollEdge = () => {
      const scrollBottom = window.innerHeight + window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      if (window.scrollY < 40) {
        setActiveView('overview');
      } else if (scrollBottom >= docHeight - 40) {
        setActiveView('prescriptions');
      }
    };
    window.addEventListener('scroll', onScrollEdge, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScrollEdge);
    };
  }, [currentUser, setActiveView]);

  if (!currentUser) {
    return (
      <>
        <AuthView />
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F7F6] text-slate-900">
      <Sidebar />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col lg:pl-[264px]">
        <Topbar />
        <main className="mx-auto w-full max-w-7xl flex-1 space-y-14 px-4 pt-6 pb-28 sm:px-6 lg:px-8 lg:pb-14">
          {SECTIONS.map((sec, idx) => (
            <section
              key={sec.id}
              id={`section-${sec.id}`}
              className="scroll-mt-24 space-y-5"
            >
              {idx > 0 && <div className="border-t border-[#DCE6E3] pt-10" />}
              <header className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-lg bg-[#0F5252] px-1.5 font-mono text-[11px] font-bold text-teal-100">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900">
                    {sec.title}
                  </h2>
                </div>
                <p className="pl-8 text-xs text-slate-500 sm:text-sm">{sec.subtitle}</p>
              </header>

              {sec.id === 'overview' && <OverviewView />}
              {sec.id === 'doctors' && <DoctorsView />}
              {sec.id === 'booking' && <BookingView />}
              {sec.id === 'medicines' && <MedicinesView />}
              {sec.id === 'reports' && <ReportsView />}
              {sec.id === 'prescriptions' && <PrescriptionsView />}
            </section>
          ))}

          <footer className="border-t border-[#E2E9E6] pt-5 text-center text-[11px] text-slate-400">
            CareSync-AI interactive frontend · Sample data saved locally in your browser · Report insights & Ask AI are simulated guidance, not medical advice.
          </footer>
        </main>
      </div>
      <MobileNav />
      <DoctorDrawer />
      <CommandPalette />
      <OtpPassModal />
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

export default App;
