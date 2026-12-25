import React from 'react';
import { CheckCircle2, Info, AlertTriangle, X, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed right-4 bottom-20 z-50 flex flex-col gap-2.5 sm:bottom-6 sm:right-6">
      {toasts.map((toast) => {
        const icon =
          toast.tone === 'success' ? (
            <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600 shrink-0" />
          ) : toast.tone === 'warning' ? (
            <AlertTriangle className="h-4.5 w-4.5 text-amber-600 shrink-0" />
          ) : toast.tone === 'danger' ? (
            <XCircle className="h-4.5 w-4.5 text-rose-600 shrink-0" />
          ) : (
            <Info className="h-4.5 w-4.5 text-teal-700 shrink-0" />
          );

        return (
          <div
            key={toast.id}
            className="animate-scale-in pointer-events-auto flex w-[320px] max-w-[92vw] items-start gap-3 rounded-2xl border border-[#DCE6E3] bg-white/95 p-3.5 shadow-xl shadow-slate-900/8 backdrop-blur-md"
          >
            <div className="mt-0.5">{icon}</div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900 leading-snug">{toast.title}</p>
              {toast.message && (
                <p className="mt-0.5 text-xs text-slate-500 leading-relaxed">{toast.message}</p>
              )}
              {toast.actionLabel && toast.onAction && (
                <button
                  onClick={() => {
                    toast.onAction?.();
                    dismissToast(toast.id);
                  }}
                  className="mt-1.5 text-xs font-semibold text-teal-800 hover:text-teal-600 underline underline-offset-2 cursor-pointer"
                >
                  {toast.actionLabel}
                </button>
              )}
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
