import { CheckCircle2 } from 'lucide-react';

interface ToastProps {
  visible: boolean;
  title: string;
  subtitle: string;
}

export function Toast({ visible, title, subtitle }: ToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed top-5 right-5 z-50 pointer-events-none transition-all duration-200 max-w-sm ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
      }`}
    >
      <div className="bg-slate-800 border border-slate-700 text-white px-4 py-3 rounded-xl shadow-2xl flex items-start gap-2.5 text-xs sm:text-sm">
        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <div className="min-w-0">
          <p className="font-semibold">{title}</p>
          {subtitle && (
            <p className="text-xs text-slate-400 truncate mt-0.5 font-mono">{subtitle}</p>
          )}
        </div>
      </div>
    </div>
  );
}
