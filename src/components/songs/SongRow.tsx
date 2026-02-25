import { Play, Pause, Heart } from "lucide-react";
import { usePlayer } from "@/contexts/PlayerContext";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { AddToPlaylistDialog } from "./AddToPlaylistDialog";
import type { Database } from "@/integrations/supabase/types";

type Song = Database["public"]["Tables"]["songs"]["Row"] & { artist_name?: string; is_verified?: boolean };

interface SongRowProps {
  song: Song;
  index: number;
  queue?: Song[];
}

const formatPlays = (count: number | null) => {
  if (!count) return "0";
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
  return count.toString();
};

export const SongRow = ({ song, index, queue }: SongRowProps) => {
  const { playSong, currentSong, isPlaying, togglePlay } = usePlayer();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [liked, setLiked] = useState(false);
  const isActive = currentSong?.id === song.id;

  useEffect(() => {
    if (!user) return;
    supabase.from("likes").select("id").eq("user_id", user.id).eq("song_id", song.id).single().then(({ data }) => {
      setLiked(!!data);
    });
  }, [user, song.id]);

  const toggleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) return;
    if (liked) {
      await supabase.from("likes").delete().eq("user_id", user.id).eq("song_id", song.id);
    } else {
      await supabase.from("likes").insert({ user_id: user.id, song_id: song.id });
    }
    setLiked(!liked);
  };

  const goToArtist = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/profile/${song.artist_id}`);
  };

  return (
    <div
      className={`flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent/50 cursor-pointer group transition-colors ${isActive ? "bg-accent" : ""}`}
      onClick={() => isActive ? togglePlay() : playSong(song, queue)}
    >
      <div className="w-8 text-center text-sm text-muted-foreground">
        {isActive && isPlaying ? (
          <Pause className="w-4 h-4 mx-auto text-primary" />
        ) : (
          <span className="group-hover:hidden">{index + 1}</span>
        )}
        {!(isActive && isPlaying) && <Play className="w-4 h-4 mx-auto hidden group-hover:block text-foreground" />}
      </div>
      <div className="w-10 h-10 rounded overflow-hidden bg-muted flex-shrink-0">
        {song.cover_url ? (
          <img src={song.cover_url} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-sm">🎵</div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium truncate ${isActive ? "text-primary" : ""}`}>{song.title}</p>
        <p className="text-xs text-muted-foreground truncate flex items-center gap-1">
          <span onClick={goToArtist} className="hover:underline hover:text-foreground transition-colors">
            {song.artist_name || "Artista"}
          </span>
          {song.is_verified && <VerifiedBadge size="sm" />}
        </p>
      </div>
      <span className="text-xs text-muted-foreground hidden sm:block">▶ {formatPlays(song.play_count)}</span>
      <div onClick={(e) => e.stopPropagation()}>
        <AddToPlaylistDialog songId={song.id} />
      </div>
      <button onClick={toggleLike} className={`${liked ? "text-primary" : "text-muted-foreground opacity-0 group-hover:opacity-100"} transition-all`}>
        <Heart className={`w-4 h-4 ${liked ? "fill-primary" : ""}`} />
      </button>
    </div>
  );
};
