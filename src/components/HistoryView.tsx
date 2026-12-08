import { ClipboardList, Copy } from 'lucide-react';
import type { CopiedHistoryItem } from '../types/radio';

interface HistoryViewProps {
  history: CopiedHistoryItem[];
  onCopyUrl: (url: string) => void;
  onClearHistory: () => void;
}

export function HistoryView({ history, onCopyUrl, onClearHistory }: HistoryViewProps) {
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-lg font-semibold text-white">
            История скопированных потоков
          </h2>
          <p className="text-xs text-slate-400">
            Быстрый доступ к последним ссылкам, которые вы копировали
          </p>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-rose-950/60 border border-slate-800 hover:border-rose-800/60 text-xs text-slate-300 hover:text-rose-200 transition-colors"
          >
            Очистить историю
          </button>
        )}
      </div>

      {history.length > 0 ? (
        <div className="space-y-2.5">
          {history.map((item) => (
            <div
              key={`${item.url}-${item.time}`}
              data-testid="history-item"
              className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-white truncate">{item.name}</span>
                  <span className="text-[11px] text-slate-500 shrink-0">{item.time}</span>
                </div>
                <p className="text-xs font-mono text-cyan-400 truncate mt-0.5">{item.url}</p>
              </div>
              <button
                type="button"
                onClick={() => onCopyUrl(item.url)}
                aria-label={`Копировать ссылку ${item.name}`}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 shrink-0"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Копировать</span>
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-14 px-4 bg-slate-900/40 border border-slate-800/70 rounded-2xl">
          <ClipboardList className="w-8 h-8 text-slate-600 mx-auto mb-2.5" />
          <h3 className="text-sm sm:text-base font-semibold text-white mb-1">
            История копирований пуста
          </h3>
          <p className="text-xs text-slate-400">
            Скопируйте ссылку на поток любой станции, и она появится здесь.
          </p>
        </div>
      )}
    </section>
  );
}
