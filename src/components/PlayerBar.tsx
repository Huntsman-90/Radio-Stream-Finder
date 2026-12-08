import { Copy, Play, Square, Volume2, VolumeX, X } from 'lucide-react';
import type { PlayerStatus, Station } from '../types/radio';
import { getStreamUrl, isHttpsStream } from '../utils/radioLogic';

interface PlayerBarProps {
  station: Station | null;
  status: PlayerStatus;
  volume: number;
  muted: boolean;
  onPlayToggle: () => void;
  onMuteToggle: () => void;
  onVolumeChange: (val: number) => void;
  onCopyStream: () => void;
  onClose: () => void;
}

export function PlayerBar({
  station,
  status,
  volume,
  muted,
  onPlayToggle,
  onMuteToggle,
  onVolumeChange,
  onCopyStream,
  onClose,
}: PlayerBarProps) {
  const isPlaying = status === 'playing';
  const isLoading = status === 'loading';
  const streamUrl = getStreamUrl(station);

  let statusText = 'Готово к воспроизведению';
  let statusClass = 'text-xs text-slate-400 truncate';

  if (station) {
    if (isLoading) {
      statusText = 'Подключение к потоку...';
      statusClass = 'text-xs text-amber-400 truncate';
    } else if (isPlaying) {
      const codec = (station.codec || '').toUpperCase();
      const br = station.bitrate ? `${station.bitrate} kbps` : '';
      const meta = [codec, br].filter(Boolean).join(' ');
      statusText = `В эфире${meta ? ` · ${meta}` : ''}`;
      statusClass = 'text-xs text-emerald-400 truncate';
    } else if (status === 'error') {
      statusText = isHttpsStream(streamUrl)
        ? 'Поток не воспроизводится в браузере — скопируйте ссылку для VLC'
        : 'HTTP-поток заблокирован браузером — скопируйте ссылку для плеера';
      statusClass = 'text-xs text-rose-400 truncate';
    } else {
      statusText = 'На паузе';
    }
  }

  return (
    <footer
      data-testid="player-bar"
      aria-hidden={!station}
      className={`fixed bottom-0 inset-x-0 z-40 bg-slate-900/95 backdrop-blur-lg border-t border-slate-800 shadow-2xl transition-transform duration-300 ${
        station ? 'translate-y-0' : 'translate-y-full pointer-events-none'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={onPlayToggle}
            aria-label={isPlaying || isLoading ? 'Остановить воспроизведение' : 'Воспроизвести станцию'}
            className="w-10 h-10 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center shrink-0 transition-colors shadow-lg shadow-indigo-600/25"
          >
            {isPlaying || isLoading ? (
              <Square className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 fill-current" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold text-white truncate">
                {station ? station.name : 'Выберите станцию'}
              </p>
              {isPlaying && (
                <div className="flex items-end gap-0.5 h-3.5 shrink-0" aria-hidden="true">
                  <span className="eq-bar w-0.5 h-full bg-emerald-400 rounded-full" />
                  <span className="eq-bar w-0.5 h-full bg-emerald-400 rounded-full" />
                  <span className="eq-bar w-0.5 h-full bg-emerald-400 rounded-full" />
                  <span className="eq-bar w-0.5 h-full bg-emerald-400 rounded-full" />
                </div>
              )}
            </div>
            <p className={statusClass}>{statusText}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onMuteToggle}
              aria-label={muted ? 'Включить звук' : 'Выключить звук'}
              className="p-1.5 text-slate-400 hover:text-white transition-colors"
            >
              {muted || volume === 0 ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <input
              type="range"
              min="0"
              max="100"
              value={muted ? 0 : volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              aria-label="Громкость"
              className="w-20 sm:w-24 accent-indigo-500 cursor-pointer"
            />
          </div>

          <button
            type="button"
            onClick={onCopyStream}
            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors flex items-center gap-1.5"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Копировать поток</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть плеер"
            className="p-1.5 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </footer>
  );
}
