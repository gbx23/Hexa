import { useEffect, useState } from "react";
import { Plus, Music, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import type { Database } from "@/integrations/supabase/types";

type Playlist = Database["public"]["Tables"]["playlists"]["Row"];

interface AddToPlaylistDialogProps {
  songId: string;
  trigger?: React.ReactNode;
}

export const AddToPlaylistDialog = ({ songId, trigger }: AddToPlaylistDialogProps) => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [addedTo, setAddedTo] = useState<Set<string>>(new Set());
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!user || !open) return;
    const fetchData = async () => {
      const { data: pls } = await supabase
        .from("playlists")
        .select("*")
        .eq("owner_id", user.id)
        .order("created_at", { ascending: false });
      setPlaylists(pls || []);

      // Check which playlists already have this song
      const { data: existing } = await supabase
        .from("playlist_songs")
        .select("playlist_id")
        .eq("song_id", songId);
      setAddedTo(new Set((existing || []).map((e) => e.playlist_id)));
    };
    fetchData();
  }, [user, open, songId]);

  const addToPlaylist = async (playlistId: string) => {
    if (addedTo.has(playlistId)) {
      // Remove from playlist
      await supabase.from("playlist_songs").delete().eq("playlist_id", playlistId).eq("song_id", songId);
      setAddedTo((prev) => {
        const next = new Set(prev);
        next.delete(playlistId);
        return next;
      });
      toast.success("Removida da playlist");
      return;
    }

    const { data: last } = await supabase
      .from("playlist_songs")
      .select("position")
      .eq("playlist_id", playlistId)
      .order("position", { ascending: false })
      .limit(1);
    const nextPos = (last?.[0]?.position ?? -1) + 1;

    const { error } = await supabase
      .from("playlist_songs")
      .insert({ playlist_id: playlistId, song_id: songId, position: nextPos });
    if (error) {
      toast.error("Erro ao adicionar");
      return;
    }
    setAddedTo((prev) => new Set(prev).add(playlistId));
    toast.success("Adicionada à playlist!");
  };

  const createAndAdd = async () => {
    if (!user || !newName.trim()) return;
    setCreating(true);
    const { data, error } = await supabase
      .from("playlists")
      .insert({ name: newName.trim(), owner_id: user.id })
      .select()
      .single();
    if (error || !data) {
      toast.error("Erro ao criar playlist");
      setCreating(false);
      return;
    }
    await supabase.from("playlist_songs").insert({ playlist_id: data.id, song_id: songId, position: 0 });
    setPlaylists((prev) => [data, ...prev]);
    setAddedTo((prev) => new Set(prev).add(data.id));
    setNewName("");
    setCreating(false);
    toast.success("Playlist criada e música adicionada!");
  };

  if (!user) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <button className="p-1.5 text-muted-foreground hover:text-foreground transition-colors" title="Adicionar à playlist">
            <Plus className="w-4 h-4" />
          </button>
        )}
      </DialogTrigger>
      <DialogContent className="bg-card border-border max-w-sm">
        <DialogHeader>
          <DialogTitle>Adicionar à Playlist</DialogTitle>
        </DialogHeader>
        <div className="flex gap-2">
          <Input
            placeholder="Nova playlist..."
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="bg-secondary border-border"
            onKeyDown={(e) => e.key === "Enter" && createAndAdd()}
          />
          <Button size="sm" onClick={createAndAdd} disabled={!newName.trim() || creating}>
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        <div className="space-y-1 max-h-60 overflow-y-auto">
          {playlists.map((pl) => (
            <button
              key={pl.id}
              onClick={() => addToPlaylist(pl.id)}
              className="flex items-center gap-3 w-full p-2.5 rounded-lg hover:bg-accent transition-colors text-left"
            >
              <div className="w-9 h-9 rounded bg-accent flex items-center justify-center flex-shrink-0">
                {pl.cover_url ? (
                  <img src={pl.cover_url} alt="" className="w-full h-full rounded object-cover" />
                ) : (
                  <Music className="w-4 h-4 text-muted-foreground" />
                )}
              </div>
              <span className="flex-1 text-sm font-medium truncate">{pl.name}</span>
              {addedTo.has(pl.id) && <Check className="w-4 h-4 text-primary flex-shrink-0" />}
            </button>
          ))}
          {playlists.length === 0 && (
            <p className="text-muted-foreground text-sm text-center py-4">Nenhuma playlist. Crie uma acima!</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
