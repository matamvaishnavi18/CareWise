import React from 'react';
import {
  LayoutDashboard,
  Stethoscope,
  CalendarClock,
  Pill,
  FileBarChart2,
  ClipboardList,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { ViewRoute } from '../../types';

const MOBILE_ITEMS: { id: ViewRoute; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'doctors', label: 'Doctors', icon: Stethoscope },
  { id: 'booking', label: 'Booking', icon: CalendarClock },
  { id: 'medicines', label: 'Meds', icon: Pill },
  { id: 'reports', label: 'Reports', icon: FileBarChart2 },
  { id: 'prescriptions', label: 'Vault', icon: ClipboardList },
];

export const MobileNav: React.FC = () => {
  const { activeView, navigateToSection, medicines } = useApp();
  const pendingMeds = medicines.filter((m) => m.status === 'pending').length;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E2E9E6] bg-white/95 px-1.5 py-2 backdrop-blur-md lg:hidden">
      <div className="mx-auto grid max-w-lg grid-cols-6 gap-1">
        {MOBILE_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => navigateToSection(item.id)}
              aria-current={active ? 'true' : undefined}
              className={`relative flex flex-col items-center justify-center rounded-2xl py-1.5 text-[10px] font-semibold transition cursor-pointer ${
                active ? 'bg-[#0F5252] text-white' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <Icon className="h-[17px] w-[17px]" />
              <span className="mt-0.5 truncate max-w-full px-0.5">{item.label}</span>
              {item.id === 'medicines' && pendingMeds > 0 && !active && (
                <span className="absolute right-2.5 top-1 h-2 w-2 rounded-full bg-amber-500 ring-2 ring-white" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
