import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import {
  filterCountryOptions,
  formatCountryLabel,
  getCountryByCode,
  resolveCountryInput,
  type CountryOption,
} from '../data/countries';

interface CountryFilterProps {
  countries: CountryOption[];
  selectedCode: string;
  countryQuery: string;
  onChange: (next: { country: string; countryQuery: string }) => void;
}

export function CountryFilter({
  countries,
  selectedCode,
  countryQuery,
  onChange,
}: CountryFilterProps) {
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const selectedLabel = useMemo(() => {
    if (selectedCode) {
      const found =
        countries.find((c) => c.code === selectedCode) || getCountryByCode(selectedCode);
      return found ? formatCountryLabel(found) : selectedCode;
    }
    return countryQuery;
  }, [countries, countryQuery, selectedCode]);

  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState(selectedLabel);
  const [highlightIndex, setHighlightIndex] = useState(-1);

  // Sync external reset / selection changes
  useEffect(() => {
    setInputText(selectedLabel);
  }, [selectedLabel]);

  // Close on outside click
  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, []);

  // When input exactly matches the currently selected formatted label, show all countries on open
  const searchTerm = useMemo(() => {
    if (selectedCode && inputText.trim() === selectedLabel.trim()) {
      return '';
    }
    return inputText;
  }, [inputText, selectedCode, selectedLabel]);

  const filteredCountries = useMemo(
    () => filterCountryOptions(countries, searchTerm),
    [countries, searchTerm]
  );

  const handleSelectAll = () => {
    setInputText('');
    setIsOpen(false);
    setHighlightIndex(-1);
    onChange({ country: '', countryQuery: '' });
  };

  const handleSelectCountry = (country: CountryOption) => {
    setInputText(formatCountryLabel(country));
    setIsOpen(false);
    setHighlightIndex(-1);
    onChange({ country: country.code, countryQuery: '' });
  };

  const handleApplyManual = () => {
    const trimmed = inputText.trim();
    if (!trimmed) {
      handleSelectAll();
      return;
    }

    if (highlightIndex >= 0 && filteredCountries[highlightIndex]) {
      handleSelectCountry(filteredCountries[highlightIndex]);
      return;
    }

    const resolved = resolveCountryInput(countries, trimmed);
    if (resolved.code) {
      const found = countries.find((c) => c.code === resolved.code);
      if (found) {
        handleSelectCountry(found);
        return;
      }
    }

    setIsOpen(false);
    setHighlightIndex(-1);
    onChange({ country: '', countryQuery: resolved.freeText || trimmed });
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIsOpen(true);
      setHighlightIndex((prev) =>
        filteredCountries.length === 0 ? -1 : Math.min(prev + 1, filteredCountries.length - 1)
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIsOpen(true);
      setHighlightIndex((prev) => Math.max(prev - 1, -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      handleApplyManual();
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setHighlightIndex(-1);
    }
  };

  const showApplyHint = Boolean(
    inputText.trim() &&
      !(selectedCode && inputText.trim() === selectedLabel.trim()) &&
      inputText.trim() !== countryQuery.trim()
  );

  return (
    <div ref={containerRef} className="relative">
      <label htmlFor="filter-country" className="block text-xs text-slate-400 mb-1">
        Страна
      </label>

      <div className="relative flex items-center">
        <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 pointer-events-none" />
        <input
          ref={inputRef}
          id="filter-country"
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-autocomplete="list"
          value={inputText}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            const val = e.target.value;
            setInputText(val);
            setIsOpen(true);
            setHighlightIndex(-1);
            if (!val.trim() && (selectedCode || countryQuery)) {
              onChange({ country: '', countryQuery: '' });
            }
          }}
          onKeyDown={handleKeyDown}
          placeholder="Все страны (поиск / ввод)"
          className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-14 py-2 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-indigo-500 transition-colors"
        />

        <div className="absolute right-1.5 flex items-center gap-0.5">
          {(inputText || selectedCode || countryQuery) && (
            <button
              type="button"
              onClick={handleSelectAll}
              aria-label="Сбросить фильтр страны"
              className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800/80 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setIsOpen((prev) => !prev);
              inputRef.current?.focus();
            }}
            aria-label={isOpen ? 'Закрыть список стран' : 'Открыть список стран'}
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800/80 transition-colors"
          >
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
            />
          </button>
        </div>
      </div>

      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Список стран"
          className="absolute left-0 right-0 mt-1.5 bg-slate-950 border border-slate-700/90 rounded-xl shadow-2xl z-30 max-h-64 overflow-y-auto divide-y divide-slate-800/60"
        >
          {showApplyHint && (
            <button
              type="button"
              onClick={handleApplyManual}
              className="w-full px-3 py-2 text-left text-xs bg-indigo-950/60 hover:bg-indigo-900/60 text-indigo-200 flex items-center justify-between gap-2 transition-colors"
            >
              <span>
                Искать страну: <strong className="text-white">«{inputText.trim()}»</strong>
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-600 text-white shrink-0">
                Enter
              </span>
            </button>
          )}

          <button
            type="button"
            role="option"
            aria-selected={!selectedCode && !countryQuery}
            onClick={handleSelectAll}
            className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between transition-colors ${
              !selectedCode && !countryQuery
                ? 'bg-slate-800/90 text-white font-medium'
                : 'text-slate-300 hover:bg-slate-900 hover:text-white'
            }`}
          >
            <span>Все страны ({countries.length})</span>
            {!selectedCode && !countryQuery && <Check className="w-3.5 h-3.5 text-indigo-400" />}
          </button>

          {filteredCountries.length > 0 ? (
            filteredCountries.map((country, idx) => {
              const isSelected = selectedCode === country.code;
              const isHighlighted = idx === highlightIndex;
              return (
                <button
                  key={country.code}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelectCountry(country)}
                  className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors ${
                    isHighlighted
                      ? 'bg-indigo-600/30 text-white'
                      : isSelected
                        ? 'bg-slate-800/90 text-white font-medium'
                        : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                  }`}
                >
                  <span className="truncate">
                    {country.nameRu}{' '}
                    <span className="text-slate-400">({country.code})</span>
                    {country.nameEn.toLowerCase() !== country.nameRu.toLowerCase() && (
                      <span className="text-slate-500 ml-1 text-[11px]">· {country.nameEn}</span>
                    )}
                  </span>
                  <span className="flex items-center gap-1.5 shrink-0">
                    {typeof country.stationCount === 'number' && country.stationCount > 0 && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
                        {country.stationCount}
                      </span>
                    )}
                    {isSelected && <Check className="w-3.5 h-3.5 text-indigo-400" />}
                  </span>
                </button>
              );
            })
          ) : (
            <div className="px-3 py-3 text-xs text-slate-400">
              Совпадений в списке нет — нажмите{' '}
              <button
                type="button"
                onClick={handleApplyManual}
                className="text-indigo-400 hover:text-indigo-300 underline underline-offset-2"
              >
                применить «{inputText.trim()}»
              </button>
              .
            </div>
          )}
        </div>
      )}
    </div>
  );
}
