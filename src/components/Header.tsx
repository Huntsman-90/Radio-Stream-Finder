import { ClipboardCheck, Heart, Radio, Search } from 'lucide-react';
import type { TabId } from '../types/radio';

interface HeaderProps {
  activeTab: TabId;
  favCount: number;
  historyCount: number;
  onSelectTab: (tab: TabId) => void;
}

export function Header({ activeTab, favCount, historyCount, onSelectTab }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 shrink-0">
            <Radio className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold tracking-tight text-white leading-tight">
              RadioStream Finder
            </h1>
            <p className="text-xs text-slate-400">
              Поиск сетевых радиостанций и прямых ссылок на потоки
            </p>
          </div>
        </div>

        <nav
          className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800"
          aria-label="Разделы"
        >
          <button
            id="tab-discover"
            type="button"
            aria-current={activeTab === 'discover' ? 'page' : undefined}
            onClick={() => onSelectTab('discover')}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 ${
              activeTab === 'discover'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Поиск</span>
          </button>

          <button
            id="tab-favorites"
            type="button"
            aria-current={activeTab === 'favorites' ? 'page' : undefined}
            onClick={() => onSelectTab('favorites')}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 ${
              activeTab === 'favorites'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>Избранное</span>
            <span
              data-testid="fav-count"
              className="px-1.5 py-0.5 text-[10px] rounded-full bg-slate-800 text-slate-300"
            >
              {favCount}
            </span>
          </button>

          <button
            id="tab-history"
            type="button"
            aria-current={activeTab === 'history' ? 'page' : undefined}
            onClick={() => onSelectTab('history')}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 ${
              activeTab === 'history'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>История</span>
            <span
              data-testid="history-count"
              className="px-1.5 py-0.5 text-[10px] rounded-full bg-slate-800 text-slate-300"
            >
              {historyCount}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}
