import { useState, type FormEvent, type RefObject } from 'react';
import { Radar, Search, SlidersHorizontal, X } from 'lucide-react';
import type { SearchMode, SortOrder, StationFilters } from '../types/radio';

interface SearchPanelProps {
  searchInputRef: RefObject<HTMLInputElement | null>;
  inputValue: string;
  searchMode: SearchMode;
  activeGenre: string;
  genres: string[];
  filters: StationFilters;
  onInputChange: (val: string) => void;
  onClearSearch: () => void;
  onSubmitSearch: () => void;
  onModeChange: (mode: SearchMode) => void;
  onGenreClick: (genre: string) => void;
  onFiltersChange: (next: StationFilters) => void;
  onResetFilters: () => void;
}

export function SearchPanel({
  searchInputRef,
  inputValue,
  searchMode,
  activeGenre,
  genres,
  filters,
  onInputChange,
  onClearSearch,
  onSubmitSearch,
  onModeChange,
  onGenreClick,
  onFiltersChange,
  onResetFilters,
}: SearchPanelProps) {
  const [filtersOpen, setFiltersOpen] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmitSearch();
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-4">
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <div
          className="flex rounded-xl bg-slate-950 border border-slate-800 p-1 shrink-0"
          role="group"
          aria-label="Режим поиска"
        >
          {(
            [
              { id: 'all', label: 'Везде' },
              { id: 'name', label: 'Название' },
              { id: 'tag', label: 'Жанр' },
            ] as const
          ).map((mode) => {
            const active = searchMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                aria-pressed={active}
                onClick={() => onModeChange(mode.id)}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  active ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {mode.label}
              </button>
            );
          })}
        </div>

        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchInputRef}
            id="search-input"
            type="text"
            value={inputValue}
            onChange={(e) => onInputChange(e.target.value)}
            aria-label="Поиск радиостанций"
            placeholder="Введите название станции или жанр (напр. jazz, synthwave, SomaFM, rock)..."
            className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 rounded-xl pl-10 pr-10 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition-all"
          />
          {inputValue && (
            <button
              type="button"
              onClick={onClearSearch}
              aria-label="Очистить поиск"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 shrink-0 shadow-md shadow-indigo-600/20"
        >
          <Radar className="w-4 h-4" />
          <span>Найти</span>
        </button>
      </form>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Популярные жанры:</span>
          <button
            type="button"
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen((prev) => !prev)}
            className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-medium"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Фильтры</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {genres.map((genre) => {
            const active = activeGenre.toLowerCase() === genre.toLowerCase();
            return (
              <button
                key={genre}
                type="button"
                aria-pressed={active}
                onClick={() => onGenreClick(genre)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors border ${
                  active
                    ? 'bg-indigo-600 border-indigo-500 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600 hover:text-white'
                }`}
              >
                #{genre}
              </button>
            );
          })}
        </div>
      </div>

      {filtersOpen && (
        <div className="pt-3 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label htmlFor="filter-country" className="block text-xs text-slate-400 mb-1">
              Страна
            </label>
            <select
              id="filter-country"
              value={filters.country}
              onChange={(e) => onFiltersChange({ ...filters, country: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-indigo-500"
            >
              <option value="">Все страны</option>
              <option value="UA">Украина (UA)</option>
              <option value="US">США (US)</option>
              <option value="GB">Великобритания (GB)</option>
              <option value="DE">Германия (DE)</option>
              <option value="FR">Франция (FR)</option>
              <option value="PL">Польша (PL)</option>
              <option value="NL">Нидерланды (NL)</option>
              <option value="JP">Япония (JP)</option>
              <option value="CA">Канада (CA)</option>
              <option value="CH">Швейцария (CH)</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-codec" className="block text-xs text-slate-400 mb-1">
              Кодек
            </label>
            <select
              id="filter-codec"
              value={filters.codec}
              onChange={(e) => onFiltersChange({ ...filters, codec: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-indigo-500"
            >
              <option value="">Любой кодек</option>
              <option value="MP3">MP3</option>
              <option value="AAC">AAC / AAC+</option>
              <option value="OGG">OGG / Opus</option>
              <option value="FLAC">FLAC</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-bitrate" className="block text-xs text-slate-400 mb-1">
              Мин. битрейт
            </label>
            <select
              id="filter-bitrate"
              value={String(filters.minBitrate)}
              onChange={(e) =>
                onFiltersChange({ ...filters, minBitrate: Number(e.target.value) || 0 })
              }
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-indigo-500"
            >
              <option value="0">Любой</option>
              <option value="64">64+ kbps</option>
              <option value="128">128+ kbps</option>
              <option value="192">192+ kbps</option>
              <option value="320">320+ kbps</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-order" className="block text-xs text-slate-400 mb-1">
              Сортировка
            </label>
            <select
              id="filter-order"
              value={filters.order}
              onChange={(e) =>
                onFiltersChange({ ...filters, order: e.target.value as SortOrder })
              }
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-indigo-500"
            >
              <option value="clickcount">По популярности</option>
              <option value="votes">По рейтингу</option>
              <option value="bitrate">По битрейту</option>
              <option value="name">По алфавиту</option>
            </select>
          </div>

          <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center justify-between gap-2 pt-1">
            <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
              <input
                id="filter-https"
                type="checkbox"
                checked={filters.httpsOnly}
                onChange={(e) =>
                  onFiltersChange({ ...filters, httpsOnly: e.target.checked })
                }
                className="rounded bg-slate-950 border-slate-700 text-indigo-600 focus:ring-indigo-500/30"
              />
              <span>Только HTTPS-потоки (надёжнее воспроизводятся в браузере)</span>
            </label>
            <button
              type="button"
              onClick={onResetFilters}
              className="text-xs text-slate-400 hover:text-white underline underline-offset-2"
            >
              Сбросить фильтры
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
