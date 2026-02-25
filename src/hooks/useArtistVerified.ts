import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const useIsArtist = (userId: string | undefined) => {
  return useQuery({
    queryKey: ["is-artist", userId],
    queryFn: async () => {
      if (!userId) return false;
      const { data } = await supabase
        .from("user_roles")
        .select("id")
        .eq("user_id", userId)
        .eq("role", "artist")
        .maybeSingle();
      return !!data;
    },
    enabled: !!userId,
  });
};

// Batch check: returns a Set of verified artist user IDs
export const useVerifiedArtists = (artistIds: string[]) => {
  const unique = [...new Set(artistIds)];
  return useQuery({
    queryKey: ["verified-artists", unique.sort().join(",")],
    queryFn: async () => {
      if (unique.length === 0) return new Set<string>();
      const { data } = await supabase
        .from("user_roles")
        .select("user_id")
        .in("user_id", unique)
        .eq("role", "artist");
      return new Set((data || []).map((r) => r.user_id));
    },
    enabled: unique.length > 0,
  });
};
