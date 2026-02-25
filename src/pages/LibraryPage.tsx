import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Music, Heart, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import type { Database } from "@/integrations/supabase/types";

type Playlist = Database["public"]["Tables"]["playlists"]["Row"];

const LibraryPage = () => {
  const { user } = useAuth();
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [likedCount, setLikedCount] = useState(0);
  const [newName, setNewName] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from("playlists").select("*").eq("owner_id", user.id).order("created_at", { ascending: false }).then(({ data }) => setPlaylists(data || []));
    supabase.from("likes").select("id", { count: "exact" }).eq("user_id", user.id).then(({ count }) => setLikedCount(count || 0));
  }, [user]);

  const createPlaylist = async () => {
    if (!user || !newName.trim()) return;
    const { error } = await supabase.from("playlists").insert({ name: newName.trim(), owner_id: user.id });
    if (error) { toast.error(error.message); return; }
    toast.success("Playlist criada!");
    setNewName("");
    setOpen(false);
    const { data } = await supabase.from("playlists").select("*").eq("owner_id", user.id).order("created_at", { ascending: false });
    setPlaylists(data || []);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Sua Biblioteca</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="ghost"><Plus className="w-5 h-5" /></Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border">
            <DialogHeader><DialogTitle>Nova Playlist</DialogTitle></DialogHeader>
            <Input placeholder="Nome da playlist" value={newName} onChange={(e) => setNewName(e.target.value)} className="bg-secondary border-border" />
            <Button onClick={createPlaylist} disabled={!newName.trim()}>Criar</Button>
          </DialogContent>
        </Dialog>
      </div>

      <Link to="/liked" className="flex items-center gap-3 p-3 bg-gradient-to-r from-primary/20 to-transparent rounded-lg hover:from-primary/30 transition-colors">
        <div className="w-12 h-12 rounded bg-primary/30 flex items-center justify-center"><Heart className="w-5 h-5 text-primary" /></div>
        <div>
          <p className="font-semibold">Músicas Curtidas</p>
          <p className="text-xs text-muted-foreground">{likedCount} músicas</p>
        </div>
      </Link>

      {playlists.length > 0 ? (
        <div className="space-y-2">
          {playlists.map((pl) => (
            <Link key={pl.id} to={`/playlist/${pl.id}`} className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent transition-colors">
              <div className="w-12 h-12 rounded bg-accent flex items-center justify-center">
                {pl.cover_url ? <img src={pl.cover_url} alt="" className="w-full h-full rounded object-cover" /> : <Music className="w-5 h-5 text-muted-foreground" />}
              </div>
              <div>
                <p className="font-medium">{pl.name}</p>
                <p className="text-xs text-muted-foreground">Playlist</p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground text-center py-8">Crie sua primeira playlist!</p>
      )}
    </div>
  );
};

export default LibraryPage;
