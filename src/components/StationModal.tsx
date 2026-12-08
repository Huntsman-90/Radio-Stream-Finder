import { useState } from 'react';
import { Copy, ExternalLink, FileAudio, Image, Play, Radio, X } from 'lucide-react';
import type { Station } from '../types/radio';
import {
  getStreamUrl,
  isHttpsStream,
  isValidHomepage,
  parseStationTags,
  sanitizeM3uFilename,
} from '../utils/radioLogic';

interface StationModalProps {
  station: Station | null;
  onClose: () => void;
  onCopyUrl: (station: Station, url: string) => void;
  onCopyLogo: (station: Station) => void;
  onDownloadM3u: (stations: Station[], filename: string) => void;
  onPlay: (station: Station) => void;
}

export function StationModal({
  station,
  onClose,
  onCopyUrl,
  onCopyLogo,
  onDownloadM3u,
  onPlay,
}: StationModalProps) {
  const [imgError, setImgError] = useState(false);

  if (!station) return null;

  const resolved = getStreamUrl(station);
  const original = station.url || '';
  const logoUrl = (station.favicon || '').trim();
  const tags = parseStationTags(station.tags, 8);
  const subtitle = [station.country, station.language].filter(Boolean).join(' · ') || 'Интернет-радио';
  const showHomepage = isValidHomepage(station.homepage);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
    >
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center overflow-hidden shrink-0">
              {logoUrl && !imgError ? (
                <img
                  src={logoUrl}
                  alt=""
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Radio className="w-6 h-6 text-indigo-400" />
              )}
            </div>
            <div className="min-w-0">
              <h3 id="modal-title" className="text-base font-bold text-white truncate">
                {station.name || 'Станция'}
              </h3>
              <p className="text-xs text-slate-400 truncate">{subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно деталей"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="modal-stream-resolved"
            className="block text-xs font-medium text-slate-300"
          >
            Прямая ссылка на аудиопоток (Resolved Stream URL)
          </label>
          <div className="flex gap-2">
            <input
              id="modal-stream-resolved"
              type="text"
              readOnly
              value={resolved}
              className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-cyan-300 font-mono outline-none select-all"
            />
            <button
              type="button"
              onClick={() => onCopyUrl(station, resolved)}
              aria-label="Копировать прямую ссылку на поток"
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors shrink-0 flex items-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Копировать</span>
            </button>
          </div>
        </div>

        {logoUrl && (
          <div className="space-y-1.5">
            <label htmlFor="modal-logo-url" className="block text-xs font-medium text-slate-400">
              Ссылка на логотип (Logo URL)
            </label>
            <div className="flex gap-2">
              <input
                id="modal-logo-url"
                type="text"
                readOnly
                value={logoUrl}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 font-mono outline-none select-all"
              />
              <button
                type="button"
                onClick={() => onCopyLogo(station)}
                aria-label="Копировать ссылку на логотип"
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors shrink-0 flex items-center gap-1.5"
              >
                <Image className="w-3.5 h-3.5" />
                <span>Копировать</span>
              </button>
            </div>
          </div>
        )}

        {original && original !== resolved && (
          <div className="space-y-1.5">
            <label
              htmlFor="modal-stream-original"
              className="block text-xs font-medium text-slate-400"
            >
              Исходный URL каталога / плейлиста
            </label>
            <div className="flex gap-2">
              <input
                id="modal-stream-original"
                type="text"
                readOnly
                value={original}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 font-mono outline-none select-all"
              />
              <button
                type="button"
                onClick={() => onCopyUrl(station, original)}
                aria-label="Копировать исходный URL"
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors shrink-0"
              >
                Копировать
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5 text-xs bg-slate-950/70 border border-slate-800/80 rounded-xl p-3">
          <div>
            <span className="text-slate-500">Кодек:</span>{' '}
            <span className="text-slate-200 font-medium">
              {(station.codec || '—').toUpperCase()}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Битрейт:</span>{' '}
            <span className="text-slate-200 font-medium">
              {station.bitrate > 0 ? `${station.bitrate} kbps` : 'Авто'}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Протокол:</span>{' '}
            <span className="text-slate-200 font-medium">
              {isHttpsStream(resolved) ? 'HTTPS (безопасный)' : 'HTTP'}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Популярность:</span>{' '}
            <span className="text-slate-200 font-medium">{station.clickcount || 0} кликов</span>
          </div>
        </div>

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[11px]"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
          {showHomepage && (
            <a
              href={station.homepage}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-indigo-400 hover:text-indigo-300 inline-flex items-center gap-1"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Сайт станции</span>
            </a>
          )}

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={() => onDownloadM3u([station], sanitizeM3uFilename(station.name))}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors flex items-center gap-1.5"
            >
              <FileAudio className="w-3.5 h-3.5" />
              <span>Скачать .M3U</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onPlay(station);
                onClose();
              }}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Слушать</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
