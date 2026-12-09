import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Info, PlusCircle, RadioTower } from 'lucide-react';
import { FavoritesView } from './components/FavoritesView';
import { Header } from './components/Header';
import { HistoryView } from './components/HistoryView';
import { PlayerBar } from './components/PlayerBar';
import { SearchPanel } from './components/SearchPanel';
import { StationCard } from './components/StationCard';
import { StationModal } from './components/StationModal';
import { Toast } from './components/Toast';
import { ALL_COUNTRIES, type CountryOption } from './data/countries';
import { DEFAULT_GENRES, PAGE_SIZE } from './data/fallbackStations';
import { loadCountryCounts, loadTopGenres, searchStationsCatalog } from './services/radioApi';
import type {
  CatalogSource,
  CopiedHistoryItem,
  PlayerStatus,
  SearchMode,
  Station,
  StationFilters,
  TabId,
} from './types/radio';
import { copyToClipboard, loadStorage, saveStorage, triggerM3uDownload } from './utils/browserHelpers';
import { addToHistoryList, getStreamUrl, mergeUniqueStations } from './utils/radioLogic';

const INITIAL_FILTERS: StationFilters = {
  country: '',
  countryQuery: '',
  codec: '',
  minBitrate: 0,
  order: 'clickcount',
  httpsOnly: false,
};

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('discover');
  const [searchMode, setSearchMode] = useState<SearchMode>('all');
  const [inputValue, setInputValue] = useState('');
  const [query, setQuery] = useState('');
  const [activeGenre, setActiveGenre] = useState('');
  const [filters, setFilters] = useState<StationFilters>(INITIAL_FILTERS);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [stations, setStations] = useState<Station[]>([]);
  const [genres, setGenres] = useState<string[]>(DEFAULT_GENRES);
  const [countries, setCountries] = useState<CountryOption[]>(ALL_COUNTRIES);
  const [catalogSource, setCatalogSource] = useState<CatalogSource>({
    kind: 'radiobrowser',
    label: 'Каталог Radio Browser',
  });
  const [banner, setBanner] = useState<{ message: string; type: 'info' | 'warning' } | null>(null);

  const [favorites, setFavorites] = useState<Station[]>(() =>
    loadStorage<Station[]>('rf_favorites_v1', [])
  );
  const [copiedHistory, setCopiedHistory] = useState<CopiedHistoryItem[]>(() =>
    loadStorage<CopiedHistoryItem[]>('rf_copied_v1', [])
  );

  const [playingStation, setPlayingStation] = useState<Station | null>(null);
  const [playerStatus, setPlayerStatus] = useState<PlayerStatus>('idle');
  const [volume, setVolume] = useState(80);
  const [muted, setMuted] = useState(false);

  const [modalStation, setModalStation] = useState<Station | null>(null);
  const [lastCopiedId, setLastCopiedId] = useState<string | null>(null);
  const [lastCopiedLogoId, setLastCopiedLogoId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ visible: boolean; title: string; subtitle: string }>({
    visible: false,
    title: '',
    subtitle: '',
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const logoCopyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestSeqRef = useRef(0);

  const favoriteIds = useMemo(() => new Set(favorites.map((s) => s.stationuuid)), [favorites]);

  const showToast = useCallback((title: string, subtitle = '') => {
    setToast({ visible: true, title, subtitle });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 2800);
  }, []);

  const runSearch = useCallback(
    async (opts: {
      query: string;
      activeGenre: string;
      searchMode: SearchMode;
      filters: StationFilters;
      offset: number;
      append: boolean;
    }) => {
      const seq = ++requestSeqRef.current;
      if (!opts.append) {
        setStations([]);
      }
      setIsLoading(true);

      const res = await searchStationsCatalog({
        query: opts.query,
        activeGenre: opts.activeGenre,
        searchMode: opts.searchMode,
        filters: opts.filters,
        offset: opts.offset,
      });

      if (seq !== requestSeqRef.current) return;

      setStations((prev) => (opts.append ? mergeUniqueStations(prev, res.stations) : res.stations));
      setHasMore(res.hasMore);
      setCatalogSource(res.source);
      setBanner(res.banner);
      setIsLoading(false);
    },
    []
  );

  // Initial load: top genres + country counts + initial popular stations
  useEffect(() => {
    let active = true;
    loadTopGenres().then((loaded) => {
      if (active) setGenres(loaded);
    });
    loadCountryCounts().then((loaded) => {
      if (active) setCountries(loaded);
    });
    runSearch({
      query: '',
      activeGenre: '',
      searchMode: 'all',
      filters: INITIAL_FILTERS,
      offset: 0,
      append: false,
    });
    return () => {
      active = false;
    };
  }, [runSearch]);

  // Keyboard shortcuts: Escape closes modal, '/' focuses search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && modalStation) {
        setModalStation(null);
      } else if (
        e.key === '/' &&
        document.activeElement !== searchInputRef.current &&
        !modalStation &&
        !(document.activeElement instanceof HTMLInputElement) &&
        !(document.activeElement instanceof HTMLTextAreaElement)
      ) {
        e.preventDefault();
        setActiveTab('discover');
        setTimeout(() => searchInputRef.current?.focus(), 0);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalStation]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (logoCopyTimerRef.current) clearTimeout(logoCopyTimerRef.current);
    };
  }, []);

  const handleCopyStation = useCallback(
    async (station: Station, customUrl?: string) => {
      const url = customUrl || getStreamUrl(station);
      if (!url) return;
      const ok = await copyToClipboard(url);
      if (ok) {
        setLastCopiedId(station.stationuuid);
        const now = new Date();
        const timeStr = now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
        setCopiedHistory((prev) => {
          const next = addToHistoryList(prev, station, url, timeStr);
          saveStorage('rf_copied_v1', next);
          return next;
        });
        showToast('Ссылка на поток скопирована', url);
        if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
        copyTimerRef.current = setTimeout(() => {
          setLastCopiedId((cur) => (cur === station.stationuuid ? null : cur));
        }, 1800);
      } else {
        showToast('Не удалось скопировать автоматически', 'Откройте «Детали» и скопируйте вручную');
      }
    },
    [showToast]
  );

  const handleCopyLogo = useCallback(
    async (station: Station) => {
      const logoUrl = (station.favicon || '').trim();
      if (!logoUrl) {
        showToast('Логотип отсутствует', station.name);
        return;
      }
      const ok = await copyToClipboard(logoUrl);
      if (ok) {
        setLastCopiedLogoId(station.stationuuid);
        showToast('Ссылка на логотип скопирована', logoUrl);
        if (logoCopyTimerRef.current) clearTimeout(logoCopyTimerRef.current);
        logoCopyTimerRef.current = setTimeout(() => {
          setLastCopiedLogoId((cur) => (cur === station.stationuuid ? null : cur));
        }, 1800);
      } else {
        showToast('Не удалось скопировать автоматически', 'Откройте «Детали» и скопируйте вручную');
      }
    },
    [showToast]
  );

  const handleToggleFavorite = useCallback(
    (station: Station) => {
      setFavorites((prev) => {
        const exists = prev.some((s) => s.stationuuid === station.stationuuid);
        const next = exists
          ? prev.filter((s) => s.stationuuid !== station.stationuuid)
          : [station, ...prev];
        saveStorage('rf_favorites_v1', next);
        showToast(
          exists ? 'Удалено из избранного' : 'Добавлено в избранное',
          station.name || 'Станция'
        );
        return next;
      });
    },
    [showToast]
  );

  const stopPlayer = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    setPlayerStatus('idle');
  }, []);

  const playStation = useCallback(
    (station: Station) => {
      const url = getStreamUrl(station);
      if (!url) return;

      if (
        playingStation &&
        playingStation.stationuuid === station.stationuuid &&
        (playerStatus === 'playing' || playerStatus === 'loading')
      ) {
        stopPlayer();
        return;
      }

      setPlayingStation(station);
      setPlayerStatus('loading');

      const audio = audioRef.current;
      if (audio) {
        try {
          audio.pause();
          audio.src = url;
          audio.volume = muted ? 0 : volume / 100;
          const playPromise = audio.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(() => {
              setPlayerStatus('error');
            });
          }
        } catch {
          setPlayerStatus('error');
        }
      }
    },
    [muted, playerStatus, playingStation, stopPlayer, volume]
  );

  const handleModeChange = (mode: SearchMode) => {
    setSearchMode(mode);
    if (query.trim()) {
      setOffset(0);
      runSearch({
        query,
        activeGenre,
        searchMode: mode,
        filters,
        offset: 0,
        append: false,
      });
    }
  };

  const handleSubmitSearch = () => {
    const nextQuery = inputValue.trim();
    setQuery(nextQuery);
    setActiveGenre('');
    setOffset(0);
    runSearch({
      query: nextQuery,
      activeGenre: '',
      searchMode,
      filters,
      offset: 0,
      append: false,
    });
  };

  const handleClearSearch = () => {
    setInputValue('');
    setQuery('');
    setActiveGenre('');
    setOffset(0);
    runSearch({
      query: '',
      activeGenre: '',
      searchMode,
      filters,
      offset: 0,
      append: false,
    });
  };

  const handleGenreClick = (genre: string) => {
    const nextGenre = activeGenre === genre ? '' : genre;
    setActiveGenre(nextGenre);
    setQuery('');
    setInputValue('');
    setActiveTab('discover');
    setOffset(0);
    runSearch({
      query: '',
      activeGenre: nextGenre,
      searchMode,
      filters,
      offset: 0,
      append: false,
    });
  };

  const handleFiltersChange = (nextFilters: StationFilters) => {
    setFilters(nextFilters);
    setOffset(0);
    runSearch({
      query,
      activeGenre,
      searchMode,
      filters: nextFilters,
      offset: 0,
      append: false,
    });
  };

  const handleResetFilters = () => {
    setQuery('');
    setInputValue('');
    setActiveGenre('');
    setFilters(INITIAL_FILTERS);
    setOffset(0);
    runSearch({
      query: '',
      activeGenre: '',
      searchMode,
      filters: INITIAL_FILTERS,
      offset: 0,
      append: false,
    });
  };

  const handleLoadMore = () => {
    const nextOffset = offset + PAGE_SIZE;
    setOffset(nextOffset);
    runSearch({
      query,
      activeGenre,
      searchMode,
      filters,
      offset: nextOffset,
      append: true,
    });
  };

  const activeCountryLabel = filters.country
    ? (() => {
        const found = countries.find((c) => c.code === filters.country);
        return found ? `${found.nameRu} (${found.code})` : filters.country;
      })()
    : filters.countryQuery.trim();

  const resultsTitle = query.trim()
    ? `Результаты по запросу «${query.trim()}»`
    : activeGenre
      ? `Жанр: #${activeGenre}`
      : activeCountryLabel
        ? `Станции: ${activeCountryLabel}`
        : 'Популярные станции';

  const sourceDotClass =
    catalogSource.kind === 'radiobrowser'
      ? 'bg-emerald-500'
      : catalogSource.kind === 'somafm'
        ? 'bg-cyan-400'
        : 'bg-amber-500';

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Header
        activeTab={activeTab}
        favCount={favorites.length}
        historyCount={copiedHistory.length}
        onSelectTab={setActiveTab}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-5 pb-32">
        {activeTab === 'discover' && (
          <section className="space-y-5">
            <SearchPanel
              searchInputRef={searchInputRef}
              inputValue={inputValue}
              searchMode={searchMode}
              activeGenre={activeGenre}
              genres={genres}
              countries={countries}
              filters={filters}
              onInputChange={setInputValue}
              onClearSearch={handleClearSearch}
              onSubmitSearch={handleSubmitSearch}
              onModeChange={handleModeChange}
              onGenreClick={handleGenreClick}
              onFiltersChange={handleFiltersChange}
              onResetFilters={handleResetFilters}
            />

            {banner && (
              <div
                role="status"
                className={`rounded-xl border px-4 py-3 text-xs sm:text-sm flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 ${
                  banner.type === 'warning'
                    ? 'bg-amber-950/40 border-amber-800/70 text-amber-200'
                    : 'bg-slate-900 border-slate-800 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <Info className="w-4 h-4 shrink-0" />
                  <span>{banner.message}</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    runSearch({
                      query,
                      activeGenre,
                      searchMode,
                      filters,
                      offset: 0,
                      append: false,
                    })
                  }
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium transition-colors shrink-0"
                >
                  Обновить каталог
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-semibold text-white">{resultsTitle}</h2>
                <span
                  data-testid="results-count"
                  className="text-xs px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400"
                >
                  {stations.length}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${sourceDotClass}`} />
                <span>{catalogSource.label}</span>
              </div>
            </div>

            {isLoading && stations.length === 0 ? (
              <div
                data-testid="loading-skeleton"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5"
              >
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 space-y-3 animate-pulse"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-slate-800" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-slate-800 rounded w-3/4" />
                        <div className="h-3 bg-slate-800 rounded w-1/2" />
                      </div>
                    </div>
                    <div className="h-3 bg-slate-800 rounded w-full" />
                    <div className="flex gap-2 pt-1">
                      <div className="h-9 bg-slate-800 rounded-xl flex-1" />
                      <div className="h-9 bg-slate-800 rounded-xl w-20" />
                    </div>
                  </div>
                ))}
              </div>
            ) : stations.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {stations.map((station) => {
                    const isPlayingThis =
                      playingStation?.stationuuid === station.stationuuid &&
                      (playerStatus === 'playing' || playerStatus === 'loading');

                    return (
                      <StationCard
                        key={station.stationuuid}
                        station={station}
                        isFavorite={favoriteIds.has(station.stationuuid)}
                        isPlaying={isPlayingThis}
                        justCopied={lastCopiedId === station.stationuuid}
                        justCopiedLogo={lastCopiedLogoId === station.stationuuid}
                        onCopyStream={handleCopyStation}
                        onCopyLogo={handleCopyLogo}
                        onPlayToggle={playStation}
                        onToggleFavorite={handleToggleFavorite}
                        onOpenDetails={setModalStation}
                        onTagClick={handleGenreClick}
                      />
                    );
                  })}
                </div>

                {hasMore && (
                  <div className="flex justify-center pt-2">
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={handleLoadMore}
                      className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 border border-slate-700 text-sm font-medium text-slate-200 transition-colors flex items-center gap-2"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>{isLoading ? 'Загрузка...' : 'Загрузить ещё'}</span>
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-14 px-4 bg-slate-900/40 border border-slate-800/70 rounded-2xl">
                <div className="w-12 h-12 rounded-2xl bg-slate-800/80 flex items-center justify-center mx-auto mb-3 text-slate-400">
                  <RadioTower className="w-6 h-6" />
                </div>
                <h3 className="text-base font-semibold text-white mb-1">Станции не найдены</h3>
                <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto mb-4">
                  Попробуйте изменить запрос, переключить режим поиска («Везде» / «Название» /
                  «Жанр») или смягчить фильтры.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
                >
                  Показать популярные станции
                </button>
              </div>
            )}
          </section>
        )}

        {activeTab === 'favorites' && (
          <FavoritesView
            favorites={favorites}
            playingStationId={playingStation?.stationuuid ?? null}
            playerStatus={playerStatus}
            lastCopiedId={lastCopiedId}
            lastCopiedLogoId={lastCopiedLogoId}
            onExportM3u={() => {
              if (favorites.length > 0) {
                triggerM3uDownload(favorites, 'radio_favorites.m3u');
                showToast('Плейлист скачан', 'radio_favorites.m3u');
              }
            }}
            onCopyStream={handleCopyStation}
            onCopyLogo={handleCopyLogo}
            onPlayToggle={playStation}
            onToggleFavorite={handleToggleFavorite}
            onOpenDetails={setModalStation}
            onTagClick={handleGenreClick}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            history={copiedHistory}
            onCopyUrl={async (url) => {
              const ok = await copyToClipboard(url);
              if (ok) showToast('Ссылка скопирована', url);
            }}
            onClearHistory={() => {
              setCopiedHistory([]);
              saveStorage('rf_copied_v1', []);
            }}
          />
        )}
      </main>

      <PlayerBar
        station={playingStation}
        status={playerStatus}
        volume={volume}
        muted={muted}
        onPlayToggle={() => {
          if (!playingStation) return;
          if (playerStatus === 'playing' || playerStatus === 'loading') {
            stopPlayer();
          } else {
            playStation(playingStation);
          }
        }}
        onMuteToggle={() => {
          const nextMuted = !muted;
          setMuted(nextMuted);
          if (audioRef.current) {
            audioRef.current.volume = nextMuted ? 0 : volume / 100;
          }
        }}
        onVolumeChange={(val) => {
          setVolume(val);
          const nextMuted = val === 0;
          setMuted(nextMuted);
          if (audioRef.current) {
            audioRef.current.volume = val / 100;
          }
        }}
        onCopyStream={() => {
          if (playingStation) handleCopyStation(playingStation);
        }}
        onClose={() => {
          stopPlayer();
          setPlayingStation(null);
        }}
      />

      <StationModal
        key={modalStation?.stationuuid ?? 'closed'}
        station={modalStation}
        onClose={() => setModalStation(null)}
        onCopyUrl={handleCopyStation}
        onCopyLogo={handleCopyLogo}
        onDownloadM3u={(list, filename) => {
          triggerM3uDownload(list, filename);
          showToast('Плейлист скачан', filename);
        }}
        onPlay={playStation}
      />

      <Toast visible={toast.visible} title={toast.title} subtitle={toast.subtitle} />

      <audio
        ref={audioRef}
        preload="none"
        onPlaying={() => setPlayerStatus('playing')}
        onWaiting={() => {
          if (playingStation) setPlayerStatus('loading');
        }}
        onError={() => {
          if (playingStation && audioRef.current?.getAttribute('src')) {
            setPlayerStatus('error');
          }
        }}
      />
    </div>
  );
}
