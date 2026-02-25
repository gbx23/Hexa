import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX } from "lucide-react";
import { usePlayer } from "@/contexts/PlayerContext";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { useRef } from "react";

const formatTime = (s: number) => {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
};

// Simple draggable bar hook
const useSlider = (onChange: (fraction: number) => void) => {
  const barRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const getFraction = (clientX: number) => {
    if (!barRef.current) return 0;
    const rect = barRef.current.getBoundingClientRect();
    return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  };

  const handlers = {
    onPointerDown: (e: React.PointerEvent) => {
      dragging.current = true;
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
      onChange(getFraction(e.clientX));
    },
    onPointerMove: (e: React.PointerEvent) => {
      if (!dragging.current) return;
      onChange(getFraction(e.clientX));
    },
    onPointerUp: () => {
      dragging.current = false;
    },
  };

  return { barRef, handlers };
};

export const MusicPlayer = () => {
  const { currentSong, isPlaying, currentTime, duration, volume, togglePlay, seekTo, setVolume, nextSong, prevSong } = usePlayer();

  const progressSlider = useSlider((f) => seekTo(f * duration));
  const volumeSlider = useSlider((f) => setVolume(f));

  if (!currentSong) return null;

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="fixed bottom-16 md:bottom-0 left-0 right-0 z-50 bg-card border-t border-border px-4 py-2">
      <div className="max-w-screen-xl mx-auto flex items-center gap-4">
        {/* Song info */}
        <div className="flex items-center gap-3 min-w-0 w-1/3">
          {currentSong.cover_url ? (
            <img src={currentSong.cover_url} alt="" className="w-12 h-12 rounded object-cover flex-shrink-0" />
          ) : (
            <div className="w-12 h-12 rounded bg-accent flex items-center justify-center flex-shrink-0">🎵</div>
          )}
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{currentSong.title}</p>
            <p className="text-xs text-muted-foreground truncate flex items-center gap-1">
              {currentSong.artist_name || "Artista"}
              {currentSong.is_verified && <VerifiedBadge size="sm" />}
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col items-center flex-1">
          <div className="flex items-center gap-4">
            <button onClick={prevSong} className="text-muted-foreground hover:text-foreground transition-colors">
              <SkipBack className="w-4 h-4" />
            </button>
            <button onClick={togglePlay} className="w-8 h-8 rounded-full bg-foreground text-background flex items-center justify-center hover:scale-105 transition-transform">
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>
            <button onClick={nextSong} className="text-muted-foreground hover:text-foreground transition-colors">
              <SkipForward className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center gap-2 w-full max-w-md mt-1">
            <span className="text-xs text-muted-foreground w-10 text-right">{formatTime(currentTime)}</span>
            <div
              ref={progressSlider.barRef}
              className="flex-1 relative h-1 bg-muted rounded-full group cursor-pointer touch-none select-none"
              {...progressSlider.handlers}
            >
              <div className="absolute h-full bg-foreground rounded-full group-hover:bg-primary transition-colors" style={{ width: `${progress}%` }} />
              <div
                className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ left: `calc(${progress}% - 6px)` }}
              />
            </div>
            <span className="text-xs text-muted-foreground w-10">{formatTime(duration)}</span>
          </div>
        </div>

        {/* Volume (desktop only) */}
        <div className="hidden md:flex items-center gap-2 w-1/4 justify-end">
          <button onClick={() => setVolume(volume > 0 ? 0 : 1)} className="text-muted-foreground hover:text-foreground transition-colors">
            {volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <div
            ref={volumeSlider.barRef}
            className="w-24 relative h-1 bg-muted rounded-full cursor-pointer touch-none select-none group"
            {...volumeSlider.handlers}
          >
            <div className="absolute h-full bg-foreground rounded-full" style={{ width: `${volume * 100}%` }} />
            <div
              className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-foreground opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ left: `calc(${volume * 100}% - 6px)` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
