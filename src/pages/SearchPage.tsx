import { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { SongRow } from "@/components/songs/SongRow";
import { Link } from "react-router-dom";
import type { Database } from "@/integrations/supabase/types";

type Song = Database["public"]["Tables"]["songs"]["Row"] & { artist_name?: string };
type Profile = Database["public"]["Tables"]["profiles"]["Row"];

const SearchPage = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Song[]>([]);
  const [artists, setArtists] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (q: string) => {
    setQuery(q);
    if (q.length < 2) { setResults([]); setArtists([]); setSearched(false); return; }
    setLoading(true);
    setSearched(true);

    // Search songs by title
    const { data: songsByTitle } = await supabase
      .from("songs")
      .select("*")
      .ilike("title", `%${q}%`)
      .limit(20);

    // Search profiles by display_name
    const { data: profiles } = await supabase
      .from("profiles")
      .select("*")
      .ilike("display_name", `%${q}%`)
      .limit(10);

    let allSongs: Song[] = songsByTitle || [];

    // Get songs by artists found
    if (profiles && profiles.length > 0) {
      const artistIds = profiles.map(p => p.user_id);
      const { data: songsByArtist } = await supabase
        .from("songs")
        .select("*")
        .in("artist_id", artistIds)
        .limit(20);
      if (songsByArtist) {
        allSongs = [...allSongs, ...songsByArtist];
      }
    }

    // Remove duplicates
    const uniqueSongs = allSongs.filter((song, index, self) => 
      index === self.findIndex(s => s.id === song.id)
    );

    if (uniqueSongs.length > 0) {
      const artistIds = [...new Set(uniqueSongs.map(s => s.artist_id))];
      const { data: profs } = await supabase.from("profiles").select("user_id, display_name").in("user_id", artistIds);
      const map = Object.fromEntries((profs || []).map(p => [p.user_id, p.display_name]));
      setResults(uniqueSongs.map(s => ({ ...s, artist_name: map[s.artist_id] || "Artista" })));
    } else {
      setResults([]);
    }

    setArtists(profiles || []);
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Buscar</h1>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <Input
          placeholder="Buscar músicas, artistas..."
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          className="pl-10 bg-secondary border-border h-12 text-base"
        />
      </div>

      {loading ? (
        <p className="text-muted-foreground text-center py-8">Buscando...</p>
      ) : (
        <>
          {artists.length > 0 && (
            <section>
              <h2 className="text-xl font-bold mb-3">Artistas</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {artists.map((artist) => (
                  <Link
                    key={artist.user_id}
                    to={`/profile/${artist.user_id}`}
                    className="bg-card rounded-xl p-4 border border-border hover:bg-accent transition-colors block"
                  >
                    <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-accent flex items-center justify-center mx-auto mb-3 overflow-hidden">
                      {artist.avatar_url ? (
                        <img src={artist.avatar_url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-2xl">👤</span>
                      )}
                    </div>
                    <h3 className="text-center font-medium truncate">{artist.display_name}</h3>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {results.length > 0 && (
            <section>
              <h2 className="text-xl font-bold mb-3">Músicas</h2>
              <div className="bg-card rounded-xl p-2">
                {results.map((song, i) => (
                  <SongRow key={song.id} song={song} index={i} queue={results} />
                ))}
              </div>
            </section>
          )}

          {searched && artists.length === 0 && results.length === 0 && (
            <p className="text-muted-foreground text-center py-8">Nenhum resultado encontrado.</p>
          )}
          {!searched && (
            <p className="text-muted-foreground text-center py-8">Digite para buscar músicas e artistas.</p>
          )}
        </>
      )}
    </div>
  );
};

export default SearchPage;
