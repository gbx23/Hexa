import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const fetchSongsWithArtists = async (songs: any[]) => {
  try {
    console.log('fetchSongsWithArtists: Processing', songs.length, 'songs');
    const artistIds = [...new Set(songs.map((s) => s.artist_id))];
    console.log('fetchSongsWithArtists: Found artist IDs:', artistIds);

    if (artistIds.length === 0) {
      console.log('fetchSongsWithArtists: No artist IDs, returning songs with defaults');
      return songs.map((s) => ({ ...s, artist_name: "Artista", is_verified: false }));
    }

    const [{ data: profiles, error: profilesError }, { data: roles, error: rolesError }] = await Promise.all([
      supabase.from("profiles").select("user_id, display_name").in("user_id", artistIds),
      supabase.from("user_roles").select("user_id").in("user_id", artistIds).eq("role", "artist"),
    ]);

    console.log('fetchSongsWithArtists: Profiles result:', { data: profiles, error: profilesError });
    console.log('fetchSongsWithArtists: Roles result:', { data: roles, error: rolesError });

    const profileMap = Object.fromEntries((profiles || []).map((p) => [p.user_id, p.display_name]));
    const verifiedSet = new Set((roles || []).map((r) => r.user_id));

    const result = songs.map((s) => ({
      ...s,
      artist_name: profileMap[s.artist_id] || "Artista",
      is_verified: verifiedSet.has(s.artist_id),
    }));

    console.log('fetchSongsWithArtists: Returning', result.length, 'processed songs');
    return result;
  } catch (error) {
    console.error("Error fetching artists data:", error);
    // Return songs with default values if artist data fails
    return songs.map((s) => ({ ...s, artist_name: "Artista", is_verified: false }));
  }
};

export const useSongs = (limit: number = 20) => {
  return useQuery({
    queryKey: ["songs", limit],
    queryFn: async () => {
      try {
        console.log('useSongs: Starting query for', limit, 'songs');
        const { data: songs, error } = await supabase
          .from("songs")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(limit);

        console.log('useSongs: Supabase result:', { songsCount: songs?.length, error });

        if (error) {
          console.error("Error fetching songs:", error);
          return []; // Return empty array instead of throwing
        }

        if (!songs || songs.length === 0) {
          console.log('useSongs: No songs found');
          return []; // Return empty array if no songs
        }

        console.log('useSongs: Processing', songs.length, 'songs with artists');
        return await fetchSongsWithArtists(songs);
      } catch (error) {
        console.error("Error loading songs:", error);
        return []; // Return empty array on error
      }
    },
    retry: 1, // Reduce retries
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useTopSongs = () => {
  return useQuery({
    queryKey: ["top-songs"],
    queryFn: async () => {
      try {
        const { data: songs, error } = await supabase
          .from("songs")
          .select("*")
          .order("play_count", { ascending: false })
          .limit(10);

        if (error) {
          console.error("Error fetching top songs:", error);
          return []; // Return empty array instead of throwing
        }

        if (!songs || songs.length === 0) {
          return []; // Return empty array if no songs
        }

        return fetchSongsWithArtists(songs);
      } catch (error) {
        console.error("Error loading top songs:", error);
        return []; // Return empty array on error
      }
    },
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });
};

const useSongsByFlag = (flag: "is_featured" | "is_trending" | "is_new_release", queryKey: string) => {
  return useQuery({
    queryKey: [queryKey],
    queryFn: async () => {
      try {
        const { data: songs, error } = await supabase
          .from("songs")
          .select("*")
          .eq(flag, true)
          .order("created_at", { ascending: false })
          .limit(10);

        if (error) {
          console.error(`Error fetching ${queryKey}:`, error);
          return []; // Return empty array instead of throwing
        }

        if (!songs || songs.length === 0) {
          return []; // Return empty array if no songs
        }

        return fetchSongsWithArtists(songs);
      } catch (error) {
        console.error(`Error loading ${queryKey}:`, error);
        return []; // Return empty array on error
      }
    },
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });
};

export const useFeaturedSongs = () => useSongsByFlag("is_featured", "featured-songs");
export const useTrendingSongs = () => useSongsByFlag("is_trending", "trending-songs");
export const useNewReleaseSongs = () => useSongsByFlag("is_new_release", "new-release-songs");

export const usePopularArtists = () => {
  return useQuery({
    queryKey: ["popular-artists"],
    queryFn: async () => {
      try {
        const { data: roles, error } = await supabase
          .from("user_roles")
          .select("user_id")
          .eq("role", "artist");

        if (error) {
          console.error("Error fetching artist roles:", error);
          return []; // Return empty array instead of throwing
        }

        if (!roles || roles.length === 0) {
          return []; // Return empty array if no artists
        }

        const artistIds = roles.map(r => r.user_id);
        const { data: profiles, error: pError } = await supabase
          .from("profiles")
          .select("*")
          .in("user_id", artistIds)
          .limit(10);

        if (pError) {
          console.error("Error fetching artist profiles:", pError);
          return []; // Return empty array instead of throwing
        }

        return profiles || [];
      } catch (error) {
        console.error("Error loading popular artists:", error);
        return []; // Return empty array on error
      }
    },
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });
};
