import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addToHistoryList,
  applyClientFilters,
  buildSearchParams,
  filterFallbackStations,
  generateM3uContent,
  getStreamUrl,
  isHttpsStream,
  mapSomaChannels,
  mergeGenres,
  mergeUniqueStations,
  parseStationTags,
  sanitizeM3uFilename,
} from './radioLogic';
import {
  ALL_COUNTRIES,
  filterCountryOptions,
  mergeCountryCounts,
  resolveCountryInput,
} from '../data/countries';
import type { Station, StationFilters } from '../types/radio';

const DEFAULT_FILTERS: StationFilters = {
  country: '',
  countryQuery: '',
  codec: '',
  minBitrate: 0,
  order: 'clickcount',
  httpsOnly: false,
};

test('getStreamUrl prefers url_resolved and falls back to url', () => {
  const st1 = { url: 'http://orig.example', url_resolved: 'https://resolved.example' } as Station;
  const st2 = { url: 'https://only-orig.example', url_resolved: '' } as Station;
  assert.equal(getStreamUrl(st1), 'https://resolved.example');
  assert.equal(getStreamUrl(st2), 'https://only-orig.example');
  assert.equal(getStreamUrl(null), '');
});

test('isHttpsStream validates HTTPS URLs case-insensitively', () => {
  assert.equal(isHttpsStream('https://stream.example.com/mp3'), true);
  assert.equal(isHttpsStream('HTTPS://stream.example.com/mp3'), true);
  assert.equal(isHttpsStream('http://stream.example.com/mp3'), false);
  assert.equal(isHttpsStream(''), false);
});

test('buildSearchParams constructs query parameters cleanly including countryQuery', () => {
  const qs = buildSearchParams({
    query: 'synthwave',
    activeGenre: '',
    filters: {
      country: 'US',
      countryQuery: '',
      codec: 'MP3',
      minBitrate: 128,
      order: 'name',
      httpsOnly: false,
    },
    overrideType: 'name',
    limit: 20,
    offset: 40,
  });
  const params = new URLSearchParams(qs);
  assert.equal(params.get('name'), 'synthwave');
  assert.equal(params.get('countrycode'), 'US');
  assert.equal(params.get('codec'), 'MP3');
  assert.equal(params.get('bitrateMin'), '128');
  assert.equal(params.get('order'), 'name');
  assert.equal(params.get('reverse'), 'false');
  assert.equal(params.get('limit'), '20');
  assert.equal(params.get('offset'), '40');

  const qsRu = buildSearchParams({
    query: '',
    activeGenre: '',
    filters: { ...DEFAULT_FILTERS, countryQuery: 'Бразилия' },
    overrideType: 'default',
  });
  assert.equal(new URLSearchParams(qsRu).get('countrycode'), 'BR');

  const qsCustom = buildSearchParams({
    query: '',
    activeGenre: '',
    filters: { ...DEFAULT_FILTERS, countryQuery: 'United' },
    overrideType: 'default',
  });
  assert.equal(new URLSearchParams(qsCustom).get('country'), 'United');
});

test('applyClientFilters removes empty URLs and respects httpsOnly', () => {
  const stations = [
    { stationuuid: '1', url: '', url_resolved: '' },
    { stationuuid: '2', url: 'http://plain.example/live', url_resolved: '' },
    { stationuuid: '3', url: 'https://secure.example/live', url_resolved: 'https://secure.example/live' },
  ] as Station[];

  assert.equal(applyClientFilters(stations, false).length, 2);
  const httpsOnly = applyClientFilters(stations, true);
  assert.equal(httpsOnly.length, 1);
  assert.equal(httpsOnly[0].stationuuid, '3');
});

test('filterFallbackStations filters by query, mode, country, countryQuery, codec, and bitrate', () => {
  const synthResults = filterFallbackStations({
    query: 'synthwave',
    activeGenre: '',
    searchMode: 'tag',
    filters: DEFAULT_FILTERS,
  });
  assert.ok(synthResults.length >= 4);
  assert.ok(synthResults.every((s) => (s.tags || '').toLowerCase().includes('synthwave')));

  const uaResults = filterFallbackStations({
    query: '',
    activeGenre: '',
    searchMode: 'all',
    filters: { ...DEFAULT_FILTERS, country: 'UA', minBitrate: 192 },
  });
  assert.equal(uaResults.length, 1);
  assert.equal(uaResults[0].countrycode, 'UA');
  assert.ok(uaResults[0].bitrate >= 192);

  const manualDeResults = filterFallbackStations({
    query: '',
    activeGenre: '',
    searchMode: 'all',
    filters: { ...DEFAULT_FILTERS, countryQuery: 'Германия' },
  });
  assert.ok(manualDeResults.length >= 2);
  assert.ok(manualDeResults.every((s) => s.countrycode === 'DE'));
});

test('countries catalog supports 200+ countries, bilingual search, aliases, and live count merge', () => {
  assert.ok(ALL_COUNTRIES.length >= 200);

  const usMatches = filterCountryOptions(ALL_COUNTRIES, 'Америка');
  assert.ok(usMatches.some((c) => c.code === 'US'));

  const ptMatches = filterCountryOptions(ALL_COUNTRIES, 'Португал');
  assert.equal(ptMatches[0]?.code, 'PT');

  assert.deepEqual(resolveCountryInput(ALL_COUNTRIES, 'Украина (UA)'), { code: 'UA', freeText: '' });
  assert.deepEqual(resolveCountryInput(ALL_COUNTRIES, 'япония'), { code: 'JP', freeText: '' });
  assert.deepEqual(resolveCountryInput(ALL_COUNTRIES, 'Браз'), { code: 'BR', freeText: '' });
  assert.deepEqual(resolveCountryInput(ALL_COUNTRIES, 'br'), { code: 'BR', freeText: '' });
  assert.deepEqual(resolveCountryInput(ALL_COUNTRIES, 'United'), { code: '', freeText: 'United' });

  const merged = mergeCountryCounts(ALL_COUNTRIES, [{ name: 'BR', stationcount: 1351 }]);
  assert.equal(merged.find((c) => c.code === 'BR')?.stationCount, 1351);
});

test('mapSomaChannels converts SomaFM channels into Station objects', () => {
  const mapped = mapSomaChannels([
    { id: 'groovesalad', title: 'Groove Salad', genre: 'ambient|chill', listeners: '1234', image: 'https://img.test/a.png' },
  ]);
  assert.equal(mapped.length, 1);
  assert.equal(mapped[0].stationuuid, 'somafm-groovesalad');
  assert.equal(mapped[0].name, 'SomaFM: Groove Salad');
  assert.equal(mapped[0].url_resolved, 'https://ice1.somafm.com/groovesalad-128-mp3');
  assert.equal(mapped[0].tags, 'ambient,chill');
  assert.equal(mapped[0].clickcount, 1234);
});

test('generateM3uContent produces valid #EXTM3U playlist', () => {
  const m3u = generateM3uContent([
    { name: 'Station One', url: 'https://a.test/1', url_resolved: 'https://a.test/1' } as Station,
    { name: 'Empty Station', url: '', url_resolved: '' } as Station,
  ]);
  assert.equal(m3u, '#EXTM3U\n#EXTINF:-1,Station One\nhttps://a.test/1');
});

test('parseStationTags, sanitizeM3uFilename, addToHistoryList, mergeGenres, mergeUniqueStations', () => {
  assert.deepEqual(parseStationTags('rock, indie, , pop, jazz', 2), ['rock', 'indie']);
  assert.equal(sanitizeM3uFilename('Radio: Best / Hits!'), 'Radio_Best_Hits.m3u');

  const history = addToHistoryList(
    [{ uuid: '1', name: 'Old', url: 'https://old', time: '10:00' }],
    { stationuuid: '2', name: 'New' } as Station,
    'https://new',
    '12:30'
  );
  assert.equal(history.length, 2);
  assert.equal(history[0].name, 'New');

  const genres = mergeGenres(['pop', 'rock', 'jazz', 'electronic', 'chillout', 'ambient', 'lofi', 'classical'], [
    { name: 'pop' },
    { name: 'techno' },
    { name: 'http://spam.com' },
  ]);
  assert.ok(genres.includes('techno'));
  assert.ok(!genres.includes('http://spam.com'));

  const merged = mergeUniqueStations(
    [{ stationuuid: 'a' } as Station],
    [{ stationuuid: 'a' } as Station, { stationuuid: 'b' } as Station]
  );
  assert.equal(merged.length, 2);
});
