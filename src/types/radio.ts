export type TabId = 'discover' | 'favorites' | 'history';

export type SearchMode = 'all' | 'name' | 'tag';

export type SortOrder = 'clickcount' | 'votes' | 'bitrate' | 'name';

export type PlayerStatus = 'idle' | 'loading' | 'playing' | 'error';

export interface Station {
  stationuuid: string;
  name: string;
  url: string;
  url_resolved: string;
  homepage?: string;
  favicon?: string;
  tags?: string;
  country?: string;
  countrycode?: string;
  language?: string;
  codec?: string;
  bitrate: number;
  clickcount: number;
  votes: number;
}

export interface StationFilters {
  country: string;
  countryQuery: string;
  codec: string;
  minBitrate: number;
  order: SortOrder;
  httpsOnly: boolean;
}

export interface CopiedHistoryItem {
  uuid: string;
  name: string;
  url: string;
  time: string;
}

export type CatalogSource =
  | { kind: 'radiobrowser'; label: string }
  | { kind: 'somafm'; label: string }
  | { kind: 'fallback'; label: string };
