import { useState } from 'react';
import { Check, Copy, Heart, Image, Info, Link as LinkIcon, Play, Radio, Square } from 'lucide-react';
import type { Station } from '../types/radio';
import { getStreamUrl, isHttpsStream, parseStationTags } from '../utils/radioLogic';

interface StationCardProps {
  station: Station;
  isFavorite: boolean;
  isPlaying: boolean;
  justCopied: boolean;
  justCopiedLogo: boolean;
  onCopyStream: (station: Station) => void;
  onCopyLogo: (station: Station) => void;
  onPlayToggle: (station: Station) => void;
  onToggleFavorite: (station: Station) => void;
  onOpenDetails: (station: Station) => void;
  onTagClick: (tag: string) => void;
}

export function StationCard({
  station,
  isFavorite,
  isPlaying,
  justCopied,
  justCopiedLogo,
  onCopyStream,
  onCopyLogo,
  onPlayToggle,
  onToggleFavorite,
  onOpenDetails,
  onTagClick,
}: StationCardProps) {
  const [imgError, setImgError] = useState(false);

  const streamUrl = getStreamUrl(station);
  const https = isHttpsStream(streamUrl);
  const hasLogo = Boolean(station.favicon && station.favicon.trim());
  const tags = parseStationTags(station.tags, 3);
  const codec = (station.codec || 'STREAM').toUpperCase();
  const bitrate = station.bitrate > 0 ? `${station.bitrate} kbps` : 'Auto';
  const country = station.countrycode || station.country || 'INTL';
  const stationName = station.name || 'Без названия';

  return (
    <article
      data-testid="station-card"
      className={`bg-slate-900/80 hover:bg-slate-900 border ${
        isPlaying ? 'border-indigo-500/80 ring-1 ring-indigo-500/30' : 'border-slate-800'
      } rounded-2xl p-4 flex flex-col justify-between gap-3.5 transition-all`}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-slate-800 border border-slate-700/80 overflow-hidden shrink-0">
              {hasLogo && !imgError ? (
                <img
                  src={station.favicon}
                  alt=""
                  loading="lazy"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-indigo-400 bg-slate-800">
                  <Radio className="w-5 h-5" />
                </div>
              )}
            </div>

            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-white truncate" title={stationName}>
                {stationName}
              </h3>
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400 mt-0.5">
                <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-medium">
                  {country}
                </span>
                <span>
                  {codec} · {bitrate}
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded font-medium ${
                    https
                      ? 'bg-emerald-950/70 text-emerald-400 border border-emerald-800/50'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {https ? 'HTTPS' : 'HTTP'}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleFavorite(station)}
            aria-label={
              isFavorite
                ? `Убрать ${stationName} из избранного`
                : `Добавить ${stationName} в избранное`
            }
            aria-pressed={isFavorite}
            className={`p-1.5 rounded-lg transition-colors shrink-0 ${
              isFavorite
                ? 'text-rose-400 bg-rose-950/50 hover:bg-rose-950'
                : 'text-slate-500 hover:text-rose-400 hover:bg-slate-800'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 min-h-[24px]">
          {tags.length > 0 ? (
            tags.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => onTagClick(t)}
                className="px-2 py-0.5 rounded-md bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 transition-colors"
              >
                #{t}
              </button>
            ))
          ) : (
            <span className="text-[11px] text-slate-500">Жанр не указан</span>
          )}
        </div>

        <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl px-2.5 py-1.5 flex items-center gap-2">
          <LinkIcon className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          <span className="text-[11px] font-mono text-slate-400 truncate flex-1">{streamUrl}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => onCopyStream(station)}
          aria-label={`Копировать поток ${stationName}`}
          className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
            justCopied ? 'bg-emerald-600 text-white' : 'bg-indigo-600 hover:bg-indigo-500 text-white'
          }`}
        >
          {justCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{justCopied ? 'Скопировано!' : 'Копировать поток'}</span>
        </button>

        <button
          type="button"
          onClick={() => onPlayToggle(station)}
          aria-label={isPlaying ? `Остановить ${stationName}` : `Слушать ${stationName}`}
          className={`py-2 px-3 rounded-xl text-xs font-medium border transition-colors flex items-center justify-center gap-1 ${
            isPlaying
              ? 'bg-emerald-950/70 border-emerald-700 text-emerald-300'
              : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
          }`}
        >
          {isPlaying ? (
            <Square className="w-3.5 h-3.5" />
          ) : (
            <Play className="w-3.5 h-3.5 fill-current" />
          )}
        </button>

        <button
          type="button"
          disabled={!hasLogo}
          onClick={() => onCopyLogo(station)}
          aria-label={
            hasLogo ? `Копировать логотип ${stationName}` : `Логотип ${stationName} отсутствует`
          }
          className={`py-2 px-2.5 rounded-xl border transition-colors ${
            !hasLogo
              ? 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
              : justCopiedLogo
                ? 'bg-emerald-600 border-emerald-500 text-white'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300 hover:text-white'
          }`}
        >
          {justCopiedLogo ? <Check className="w-3.5 h-3.5" /> : <Image className="w-3.5 h-3.5" />}
        </button>

        <button
          type="button"
          onClick={() => onOpenDetails(station)}
          aria-label={`Детали и .M3U для ${stationName}`}
          className="py-2 px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white transition-colors"
        >
          <Info className="w-3.5 h-3.5" />
        </button>
      </div>
    </article>
  );
}
