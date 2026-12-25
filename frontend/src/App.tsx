import React from 'react';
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
import { QueuePassModal } from './components/ui/QueuePassModal';

const AppShell: React.FC = () => {
  const { activeView, currentUser } = useApp();

  if (!currentUser) {
    return (
      <>
        <AuthView />
        <ToastContainer />
      </>
    );
  }

  const renderView = () => {
    switch (activeView) {
      case 'overview':
        return <OverviewView />;
      case 'doctors':
        return <DoctorsView />;
      case 'booking':
        return <BookingView />;
      case 'medicines':
        return <MedicinesView />;
      case 'reports':
        return <ReportsView />;
      case 'prescriptions':
        return <PrescriptionsView />;
      default:
        return <OverviewView />;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F4F7F6] text-slate-900">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-5 pb-24 sm:px-6 lg:px-8 lg:pb-10">
          {renderView()}
          <footer className="mt-10 border-t border-[#E2E9E6] pt-4 text-center text-[11px] text-slate-400">
            PulseSlot interactive frontend prototype · Sample data saved locally in your browser · Report insights are simulated previews and not medical advice.
          </footer>
        </main>
      </div>
      <MobileNav />
      <DoctorDrawer />
      <CommandPalette />
      <QueuePassModal />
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
