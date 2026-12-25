import React from 'react';
import type { Doctor } from '../../types';

interface DoctorAvatarProps {
  doctor: Doctor;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showStatusDot?: boolean;
}

const SIZE_CLASSES = {
  sm: 'h-10 w-10 text-xs rounded-xl',
  md: 'h-12 w-12 text-sm rounded-2xl',
  lg: 'h-16 w-16 text-lg rounded-2xl',
  xl: 'h-20 w-20 text-xl rounded-3xl',
};

const DOT_CLASSES = {
  sm: 'h-2.5 w-2.5 -bottom-0.5 -right-0.5 border-2',
  md: 'h-3 w-3 -bottom-0.5 -right-0.5 border-2',
  lg: 'h-3.5 w-3.5 bottom-0 right-0 border-[2.5px]',
  xl: 'h-4 w-4 bottom-0.5 right-0.5 border-[3px]',
};

export const DoctorAvatar: React.FC<DoctorAvatarProps> = ({
  doctor,
  size = 'md',
  showStatusDot = true,
}) => {
  const { bg, accent, text } = doctor.avatarPalette;

  return (
    <div className="relative shrink-0">
      <div
        className={`relative flex items-center justify-center overflow-hidden font-display font-bold tracking-tight shadow-xs ring-1 ring-black/5 ${SIZE_CLASSES[size]}`}
        style={{ backgroundColor: bg, color: text }}
      >
        {/* Subtle decorative arc */}
        <svg
          viewBox="0 0 64 64"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
          aria-hidden="true"
        >
          <circle cx="52" cy="12" r="24" fill={accent} />
          <path
            d="M12 64c0-11 9-20 20-20s20 9 20 20"
            fill={accent}
            opacity="0.35"
          />
        </svg>
        <span className="relative z-10">{doctor.initials}</span>
      </div>
      {showStatusDot && (
        <span
          title={doctor.availableNow ? 'Available now' : 'Next slot later'}
          className={`absolute rounded-full border-white ${DOT_CLASSES[size]} ${
            doctor.availableNow ? 'bg-emerald-500' : 'bg-amber-400'
          }`}
        >
          {doctor.availableNow && (
            <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400 opacity-60" />
          )}
        </span>
      )}
    </div>
  );
};
