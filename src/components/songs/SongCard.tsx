import { Play } from "lucide-react";
import { usePlayer } from "@/contexts/PlayerContext";
import { useNavigate } from "react-router-dom";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { AddToPlaylistDialog } from "./AddToPlaylistDialog";
import type { Database } from "@/integrations/supabase/types";

type Song = Database["public"]["Tables"]["songs"]["Row"] & { artist_name?: string; is_verified?: boolean };

interface SongCardProps {
  song: Song;
  queue?: Song[];
  showArtist?: boolean;
}

const formatPlays = (count: number | null) => {
  if (!count) return "0";
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
  return count.toString();
};

export const SongCard = ({ song, queue, showArtist = true }: SongCardProps) => {
  const { playSong, currentSong } = usePlayer();
  const navigate = useNavigate();
  const isActive = currentSong?.id === song.id;

  const goToArtist = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/profile/${song.artist_id}`);
  };

  return (
    <div
      className={`group relative bg-card hover:bg-accent/80 rounded-xl p-3 transition-all duration-200 cursor-pointer hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-0.5 ${isActive ? "ring-2 ring-primary/60 bg-accent/60" : ""}`}
      onClick={() => playSong(song, queue)}
    >
      <div className="relative aspect-square mb-3 rounded-lg overflow-hidden bg-muted shadow-md">
        {song.cover_url ? (
          <img src={song.cover_url} alt={song.title} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-3xl bg-gradient-to-br from-primary/20 to-accent">🎵</div>
        )}
        {/* Overlay gradient on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
        {/* Buttons */}
        <div className="absolute bottom-2 right-2 flex gap-1.5 items-center opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-200">
          <div onClick={(e) => e.stopPropagation()}>
            <AddToPlaylistDialog songId={song.id} />
          </div>
          <button className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-xl hover:scale-105 transition-transform">
            <Play className="w-5 h-5 ml-0.5" />
          </button>
        </div>
      </div>
      <h3 className="font-semibold text-sm truncate leading-tight">{song.title}</h3>
      {showArtist && (
        <p className="text-xs text-muted-foreground truncate mt-1 flex items-center gap-1">
          <span onClick={goToArtist} className="hover:underline hover:text-foreground transition-colors">
            {song.artist_name || "Artista"}
          </span>
          {song.is_verified && <VerifiedBadge size="sm" />}
        </p>
      )}
      <p className="text-[11px] text-muted-foreground/70 mt-1">▶ {formatPlays(song.play_count)}</p>
    </div>
  );
};
