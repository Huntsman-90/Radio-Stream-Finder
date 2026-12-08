import { Download, Heart } from 'lucide-react';
import type { PlayerStatus, Station } from '../types/radio';
import { StationCard } from './StationCard';

interface FavoritesViewProps {
  favorites: Station[];
  playingStationId: string | null;
  playerStatus: PlayerStatus;
  lastCopiedId: string | null;
  lastCopiedLogoId: string | null;
  onExportM3u: () => void;
  onCopyStream: (station: Station) => void;
  onCopyLogo: (station: Station) => void;
  onPlayToggle: (station: Station) => void;
  onToggleFavorite: (station: Station) => void;
  onOpenDetails: (station: Station) => void;
  onTagClick: (tag: string) => void;
}

export function FavoritesView({
  favorites,
  playingStationId,
  playerStatus,
  lastCopiedId,
  lastCopiedLogoId,
  onExportM3u,
  onCopyStream,
  onCopyLogo,
  onPlayToggle,
  onToggleFavorite,
  onOpenDetails,
  onTagClick,
}: FavoritesViewProps) {
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-lg font-semibold text-white">Избранные станции</h2>
          <p className="text-xs text-slate-400">Сохранённые радиостанции в вашем браузере</p>
        </div>

        {favorites.length > 0 && (
          <button
            type="button"
            onClick={onExportM3u}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 transition-colors flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Скачать плейлист (.m3u)</span>
          </button>
        )}
      </div>

      {favorites.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {favorites.map((station) => {
            const isPlayingThis =
              playingStationId === station.stationuuid &&
              (playerStatus === 'playing' || playerStatus === 'loading');

            return (
              <StationCard
                key={station.stationuuid}
                station={station}
                isFavorite={true}
                isPlaying={isPlayingThis}
                justCopied={lastCopiedId === station.stationuuid}
                justCopiedLogo={lastCopiedLogoId === station.stationuuid}
                onCopyStream={onCopyStream}
                onCopyLogo={onCopyLogo}
                onPlayToggle={onPlayToggle}
                onToggleFavorite={onToggleFavorite}
                onOpenDetails={onOpenDetails}
                onTagClick={onTagClick}
              />
            );
          })}
        </div>
      ) : (
        <div className="text-center py-14 px-4 bg-slate-900/40 border border-slate-800/70 rounded-2xl">
          <Heart className="w-8 h-8 text-slate-600 mx-auto mb-2.5" />
          <h3 className="text-sm sm:text-base font-semibold text-white mb-1">
            В избранном пока пусто
          </h3>
          <p className="text-xs text-slate-400">
            Нажмите на сердечко на карточке любой станции, чтобы сохранить её здесь.
          </p>
        </div>
      )}
    </section>
  );
}
