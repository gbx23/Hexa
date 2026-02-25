import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { SongRow } from "@/components/songs/SongRow";
import { Heart } from "lucide-react";
import type { Database } from "@/integrations/supabase/types";

type Song = Database["public"]["Tables"]["songs"]["Row"] & { artist_name?: string };

const LikedSongsPage = () => {
  const { user } = useAuth();
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      const { data: likes } = await supabase.from("likes").select("song_id").eq("user_id", user.id);
      if (!likes || likes.length === 0) { setSongs([]); setLoading(false); return; }
      const ids = likes.map(l => l.song_id);
      const { data: songsData } = await supabase.from("songs").select("*").in("id", ids);
      if (songsData) {
        const artistIds = [...new Set(songsData.map(s => s.artist_id))];
        const { data: profiles } = await supabase.from("profiles").select("user_id, display_name").in("user_id", artistIds);
        const map = Object.fromEntries((profiles || []).map(p => [p.user_id, p.display_name]));
        setSongs(songsData.map(s => ({ ...s, artist_name: map[s.artist_id] || "Artista" })));
      }
      setLoading(false);
    };
    fetch();
  }, [user]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-primary/60 to-primary/20 flex items-center justify-center">
          <Heart className="w-8 h-8 text-primary fill-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Músicas Curtidas</h1>
          <p className="text-muted-foreground text-sm">{songs.length} músicas</p>
        </div>
      </div>
      {loading ? (
        <p className="text-muted-foreground">Carregando...</p>
      ) : songs.length > 0 ? (
        <div className="bg-card rounded-xl p-2">
          {songs.map((song, i) => (
            <SongRow key={song.id} song={song} index={i} queue={songs} />
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground text-center py-12">Nenhuma música curtida ainda.</p>
      )}
    </div>
  );
};

export default LikedSongsPage;
