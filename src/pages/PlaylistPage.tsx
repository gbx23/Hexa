import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { SongRow } from "@/components/songs/SongRow";
import { Music, Trash2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import type { Database } from "@/integrations/supabase/types";

type Song = Database["public"]["Tables"]["songs"]["Row"] & { artist_name?: string };
type Playlist = Database["public"]["Tables"]["playlists"]["Row"];

const PlaylistPage = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetch = async () => {
      const { data: pl } = await supabase.from("playlists").select("*").eq("id", id).single();
      setPlaylist(pl);

      const { data: ps } = await supabase.from("playlist_songs").select("song_id, position").eq("playlist_id", id).order("position");
      if (ps && ps.length > 0) {
        const songIds = ps.map(p => p.song_id);
        const { data: songsData } = await supabase.from("songs").select("*").in("id", songIds);
        if (songsData) {
          const artistIds = [...new Set(songsData.map(s => s.artist_id))];
          const { data: profiles } = await supabase.from("profiles").select("user_id, display_name").in("user_id", artistIds);
          const map = Object.fromEntries((profiles || []).map(p => [p.user_id, p.display_name]));
          const ordered = songIds.map(sid => songsData.find(s => s.id === sid)).filter(Boolean) as any[];
          setSongs(ordered.map((s: any) => ({ ...s, artist_name: map[s.artist_id] || "Artista" })));
        }
      }
      setLoading(false);
    };
    fetch();
  }, [id]);

  const removeSong = async (songId: string) => {
    if (!id) return;
    await supabase.from("playlist_songs").delete().eq("playlist_id", id).eq("song_id", songId);
    setSongs(songs.filter(s => s.id !== songId));
    toast.success("Música removida da playlist");
  };

  if (loading) return <p className="text-muted-foreground p-8">Carregando...</p>;
  if (!playlist) return <p className="text-muted-foreground p-8">Playlist não encontrada.</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="w-20 h-20 rounded-lg bg-accent flex items-center justify-center overflow-hidden">
          {playlist.cover_url ? <img src={playlist.cover_url} alt="" className="w-full h-full object-cover" /> : <Music className="w-8 h-8 text-muted-foreground" />}
        </div>
        <div>
          <h1 className="text-2xl font-bold">{playlist.name}</h1>
          {playlist.description && <p className="text-muted-foreground text-sm">{playlist.description}</p>}
          <p className="text-muted-foreground text-xs mt-1">{songs.length} músicas</p>
        </div>
      </div>
      {songs.length > 0 ? (
        <div className="bg-card rounded-xl p-2">
          {songs.map((song, i) => (
            <div key={song.id} className="flex items-center">
              <div className="flex-1"><SongRow song={song} index={i} queue={songs} /></div>
              {user && playlist.owner_id === user.id && (
                <button onClick={() => removeSong(song.id)} className="p-2 text-muted-foreground hover:text-destructive transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground text-center py-12">Esta playlist está vazia.</p>
      )}
    </div>
  );
};

export default PlaylistPage;
