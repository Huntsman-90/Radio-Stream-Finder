import type { CopiedHistoryItem, SearchMode, Station, StationFilters } from '../types/radio';
import { ALL_COUNTRIES, getCountryByCode, resolveCountryInput } from '../data/countries';
import { FALLBACK_STATIONS, PAGE_SIZE } from '../data/fallbackStations';

export function getStreamUrl(station: Station | null | undefined): string {
  if (!station) return '';
  return (station.url_resolved || station.url || '').trim();
}

export function isHttpsStream(url: string | null | undefined): boolean {
  return String(url || '').trim().toLowerCase().startsWith('https://');
}

export function parseStationTags(tags: string | undefined, maxCount = 8): string[] {
  return (tags || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, maxCount);
}

export function isValidHomepage(url: string | undefined): boolean {
  return Boolean(url && /^https?:\/\//i.test(url.trim()));
}

export function buildSearchParams(options: {
  query: string;
  activeGenre: string;
  filters: StationFilters;
  overrideType: 'name' | 'tag' | 'default';
  limit?: number;
  offset?: number;
}): string {
  const params = new URLSearchParams();
  const q = options.query.trim();
  const genre = options.activeGenre.trim();

  if (options.overrideType === 'name' && q) {
    params.set('name', q);
  } else if (options.overrideType === 'tag' && (genre || q)) {
    params.set('tag', genre || q);
  } else if (genre && !q) {
    params.set('tag', genre);
  }

  if (options.filters.country) {
    params.set('countrycode', options.filters.country);
  } else if (options.filters.countryQuery.trim()) {
    const resolved = resolveCountryInput(ALL_COUNTRIES, options.filters.countryQuery);
    if (resolved.code) {
      params.set('countrycode', resolved.code);
    } else if (resolved.freeText) {
      params.set('country', resolved.freeText);
    }
  }
  if (options.filters.codec) params.set('codec', options.filters.codec);
  if (options.filters.minBitrate > 0) params.set('bitrateMin', String(options.filters.minBitrate));

  const order = options.filters.order || 'clickcount';
  params.set('order', order);
  params.set('reverse', order === 'name' ? 'false' : 'true');
  params.set('hidebroken', 'true');
  params.set('limit', String(options.limit ?? PAGE_SIZE));
  params.set('offset', String(options.offset ?? 0));

  return params.toString();
}

export function applyClientFilters(list: Station[], httpsOnly: boolean): Station[] {
  let filtered = list.filter((s) => Boolean(getStreamUrl(s)));
  if (httpsOnly) {
    filtered = filtered.filter((s) => isHttpsStream(getStreamUrl(s)));
  }
  return filtered;
}

export function sortStations(list: Station[], order: StationFilters['order']): Station[] {
  const copy = [...list];
  switch (order) {
    case 'name':
      return copy.sort((a, b) => (a.name || '').localeCompare(b.name || '', 'ru'));
    case 'bitrate':
      return copy.sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0));
    case 'votes':
      return copy.sort((a, b) => (b.votes || 0) - (a.votes || 0));
    case 'clickcount':
    default:
      return copy.sort((a, b) => (b.clickcount || 0) - (a.clickcount || 0));
  }
}

export function filterStationsLocally(
  sourceList: Station[],
  options: {
    query: string;
    activeGenre: string;
    searchMode: SearchMode;
    filters: StationFilters;
  }
): Station[] {
  const q = (options.query || options.activeGenre).trim().toLowerCase();
  let list = [...sourceList];

  if (q) {
    list = list.filter((s) => {
      const nameMatch = (s.name || '').toLowerCase().includes(q);
      const tagMatch = (s.tags || '').toLowerCase().includes(q);
      if (options.searchMode === 'name') return nameMatch;
      if (options.searchMode === 'tag') return tagMatch;
      return nameMatch || tagMatch;
    });
  }

  if (options.filters.country) {
    list = list.filter((s) => s.countrycode === options.filters.country);
  } else if (options.filters.countryQuery.trim()) {
    const resolved = resolveCountryInput(ALL_COUNTRIES, options.filters.countryQuery);
    if (resolved.code) {
      list = list.filter((s) => s.countrycode === resolved.code);
    } else {
      const cq = options.filters.countryQuery.trim().toLowerCase();
      list = list.filter((s) => {
        const countryInfo = s.countrycode ? getCountryByCode(s.countrycode) : undefined;
        return (
          (s.country || '').toLowerCase().includes(cq) ||
          (s.countrycode || '').toLowerCase() === cq ||
          (countryInfo?.nameRu || '').toLowerCase().includes(cq) ||
          (countryInfo?.nameEn || '').toLowerCase().includes(cq)
        );
      });
    }
  }
  if (options.filters.codec) {
    list = list.filter((s) => (s.codec || '').toUpperCase().includes(options.filters.codec.toUpperCase()));
  }
  if (options.filters.minBitrate > 0) {
    list = list.filter((s) => (s.bitrate || 0) >= options.filters.minBitrate);
  }

  list = applyClientFilters(list, options.filters.httpsOnly);
  return sortStations(list, options.filters.order);
}

export function filterFallbackStations(options: {
  query: string;
  activeGenre: string;
  searchMode: SearchMode;
  filters: StationFilters;
}): Station[] {
  return filterStationsLocally(FALLBACK_STATIONS, options);
}

export interface SomaChannel {
  id: string;
  title: string;
  genre?: string;
  xlimage?: string;
  largeimage?: string;
  image?: string;
  listeners?: number | string;
}

export function mapSomaChannels(channels: SomaChannel[]): Station[] {
  return channels.map((ch) => ({
    stationuuid: `somafm-${ch.id}`,
    name: `SomaFM: ${ch.title}`,
    url: `https://ice1.somafm.com/${ch.id}-128-mp3`,
    url_resolved: `https://ice1.somafm.com/${ch.id}-128-mp3`,
    homepage: `https://somafm.com/${ch.id}/`,
    favicon: ch.xlimage || ch.largeimage || ch.image || '',
    tags: (ch.genre || 'electronic,ambient').replace(/\|/g, ','),
    country: 'United States',
    countrycode: 'US',
    language: 'english',
    codec: 'MP3',
    bitrate: 128,
    clickcount: Number(ch.listeners) || 100,
    votes: Number(ch.listeners) || 100,
  }));
}

export function generateM3uContent(stations: Station[]): string {
  const lines = ['#EXTM3U'];
  for (const st of stations) {
    const url = getStreamUrl(st);
    if (!url) continue;
    lines.push(`#EXTINF:-1,${st.name || 'Radio Station'}`);
    lines.push(url);
  }
  return lines.join('\n');
}

export function sanitizeM3uFilename(name: string): string {
  const cleaned = (name || 'station').replace(/[^a-zA-Z0-9а-яА-Я_-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40);
  return `${cleaned || 'station'}.m3u`;
}

export function addToHistoryList(
  history: CopiedHistoryItem[],
  station: Station,
  url: string,
  timeStr: string
): CopiedHistoryItem[] {
  return [
    {
      uuid: station.stationuuid,
      name: station.name || 'Радиостанция',
      url,
      time: timeStr,
    },
    ...history.filter((h) => h.url !== url),
  ].slice(0, 12);
}

export function mergeGenres(defaultGenres: string[], apiTags: Array<{ name?: string }>): string[] {
  const apiNames = apiTags
    .map((t) => (t.name || '').trim().toLowerCase())
    .filter((t) => t.length >= 2 && t.length <= 20 && !t.includes('http'));
  return [...new Set([...defaultGenres.slice(0, 8), ...apiNames])].slice(0, 18);
}

export function mergeUniqueStations(existing: Station[], incoming: Station[]): Station[] {
  const seen = new Set(existing.map((s) => s.stationuuid));
  const uniqueIncoming = incoming.filter((s) => s && s.stationuuid && !seen.has(s.stationuuid));
  return [...existing, ...uniqueIncoming];
}
