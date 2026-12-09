import { ALL_COUNTRIES, mergeCountryCounts, type CountryOption } from '../data/countries';
import { DEFAULT_GENRES, FALLBACK_STATIONS, PAGE_SIZE } from '../data/fallbackStations';
import type { CatalogSource, SearchMode, Station, StationFilters } from '../types/radio';
import {
  applyClientFilters,
  buildSearchParams,
  filterFallbackStations,
  filterStationsLocally,
  mapSomaChannels,
  mergeGenres,
  type SomaChannel,
} from '../utils/radioLogic';

let lastMirrorHost: string | null = null;

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 10000): Promise<{ data: T; mirror: string | null }> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const mirror = res.headers.get('X-Radio-Mirror');
    const data = (await res.json()) as T;
    return { data, mirror };
  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
}

export async function fetchFromRadioBrowser<T = Station[]>(pathAndQuery: string): Promise<T> {
  const proxyUrl = `/api/radiobrowser?path=${encodeURIComponent(pathAndQuery)}`;
  const { data, mirror } = await fetchJsonWithTimeout<unknown>(proxyUrl, 10000);
  if (!Array.isArray(data)) {
    throw new Error('Invalid Radio Browser response');
  }
  if (mirror) {
    lastMirrorHost = mirror;
  }
  return data as unknown as T;
}

export function getActiveCatalogSourceLabel(): CatalogSource {
  return {
    kind: 'radiobrowser',
    label: lastMirrorHost ? `Radio Browser (${lastMirrorHost})` : 'Каталог Radio Browser',
  };
}

export async function loadTopGenres(): Promise<string[]> {
  try {
    const tags = await fetchFromRadioBrowser<Array<{ name?: string }>>(
      '/json/tags?order=stationcount&reverse=true&limit=20&hidebroken=true'
    );
    if (Array.isArray(tags) && tags.length > 0) {
      return mergeGenres(DEFAULT_GENRES, tags);
    }
  } catch {
    // Keep DEFAULT_GENRES silently
  }
  return [...DEFAULT_GENRES];
}

export async function loadCountryCounts(): Promise<CountryOption[]> {
  try {
    const counts = await fetchFromRadioBrowser<Array<{ name?: string; stationcount?: number }>>(
      '/json/countrycodes'
    );
    if (Array.isArray(counts) && counts.length > 0) {
      return mergeCountryCounts(ALL_COUNTRIES, counts);
    }
  } catch {
    // Keep ALL_COUNTRIES silently
  }
  return ALL_COUNTRIES;
}

export interface SearchStationsResult {
  stations: Station[];
  hasMore: boolean;
  source: CatalogSource;
  banner: { message: string; type: 'info' | 'warning' } | null;
}

export async function searchStationsCatalog(params: {
  query: string;
  activeGenre: string;
  searchMode: SearchMode;
  filters: StationFilters;
  offset: number;
}): Promise<SearchStationsResult> {
  const q = params.query.trim();
  const genre = params.activeGenre.trim();

  try {
    let results: Station[] = [];
    let hasMore = false;

    if (q && params.searchMode === 'all') {
      const [byName, byTag] = await Promise.all([
        fetchFromRadioBrowser<Station[]>(
          `/json/stations/search?${buildSearchParams({
            query: params.query,
            activeGenre: params.activeGenre,
            filters: params.filters,
            overrideType: 'name',
            limit: PAGE_SIZE,
            offset: params.offset,
          })}`
        ),
        fetchFromRadioBrowser<Station[]>(
          `/json/stations/search?${buildSearchParams({
            query: params.query,
            activeGenre: params.activeGenre,
            filters: params.filters,
            overrideType: 'tag',
            limit: PAGE_SIZE,
            offset: params.offset,
          })}`
        ),
      ]);

      const seen = new Set<string>();
      const combined = [...(Array.isArray(byName) ? byName : []), ...(Array.isArray(byTag) ? byTag : [])];
      for (const st of combined) {
        if (st && st.stationuuid && !seen.has(st.stationuuid)) {
          seen.add(st.stationuuid);
          results.push(st);
        }
      }
      hasMore =
        (Array.isArray(byName) && byName.length >= PAGE_SIZE) ||
        (Array.isArray(byTag) && byTag.length >= PAGE_SIZE);
    } else if (
      !q &&
      !genre &&
      !params.filters.country &&
      !params.filters.countryQuery.trim() &&
      !params.filters.codec &&
      !params.filters.minBitrate &&
      params.filters.order === 'clickcount' &&
      params.offset === 0
    ) {
      const data = await fetchFromRadioBrowser<Station[]>(`/json/stations/topclick/${PAGE_SIZE}`);
      results = Array.isArray(data) ? data : [];
      hasMore = results.length >= PAGE_SIZE;
    } else {
      const mode: 'name' | 'tag' | 'default' = q
        ? params.searchMode === 'name'
          ? 'name'
          : 'tag'
        : genre
          ? 'tag'
          : 'default';
      const data = await fetchFromRadioBrowser<Station[]>(
        `/json/stations/search?${buildSearchParams({
          query: params.query,
          activeGenre: params.activeGenre,
          filters: params.filters,
          overrideType: mode,
          limit: PAGE_SIZE,
          offset: params.offset,
        })}`
      );
      results = Array.isArray(data) ? data : [];
      hasMore = results.length >= PAGE_SIZE;
    }

    return {
      stations: applyClientFilters(results, params.filters.httpsOnly),
      hasMore,
      source: getActiveCatalogSourceLabel(),
      banner: null,
    };
  } catch (err) {
    // Second try: SomaFM Live Catalog via server proxy
    try {
      const { data: somaJson } = await fetchJsonWithTimeout<{ channels?: SomaChannel[] }>(
        '/api/somafm',
        8000
      );
      if (somaJson && Array.isArray(somaJson.channels)) {
        const somaStations = mapSomaChannels(somaJson.channels);
        const allCombined = [
          ...somaStations,
          ...FALLBACK_STATIONS.filter((f) => !f.stationuuid.startsWith('fb-soma-')),
        ];
        const filtered = filterStationsLocally(allCombined, {
          query: params.query,
          activeGenre: params.activeGenre,
          searchMode: params.searchMode,
          filters: params.filters,
        });
        return {
          stations: filtered,
          hasMore: false,
          source: { kind: 'somafm', label: 'SomaFM Live + Базовый' },
          banner: {
            message: 'Каталог Radio Browser недоступен — подключён живой каталог SomaFM + проверенные HTTPS-станции.',
            type: 'info',
          },
        };
      }
    } catch {
      // Fall through to built-in catalog
    }

    const fallback = filterFallbackStations({
      query: params.query,
      activeGenre: params.activeGenre,
      searchMode: params.searchMode,
      filters: params.filters,
    });

    const reason = err instanceof Error && err.message ? ` (${err.message})` : '';
    return {
      stations: fallback,
      hasMore: false,
      source: { kind: 'fallback', label: 'Резервный каталог' },
      banner: {
        message: `Внешние каталоги заблокированы или недоступны${reason} — показан встроенный список проверенных HTTPS-станций.`,
        type: 'warning',
      },
    };
  }
}
