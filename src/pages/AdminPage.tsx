import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  Upload, Users, Music, BarChart3, Shield, Trash2,
  Star, TrendingUp, Sparkles, Tag, Eye, EyeOff, Edit2, Check, X
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import type { Database } from "@/integrations/supabase/types";
import { useQueryClient } from "@tanstack/react-query";

type Song = Database["public"]["Tables"]["songs"]["Row"];
type Profile = Database["public"]["Tables"]["profiles"]["Row"];

const AdminPage = () => {
  const { user, isAdmin, isArtist } = useAuth();
  const queryClient = useQueryClient();
  const [songs, setSongs] = useState<Song[]>([]);
  const [users, setUsers] = useState<(Profile & { roles?: string[] })[]>([]);
  const [stats, setStats] = useState({ songs: 0, users: 0, plays: 0 });

  // Upload state
  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState("");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadAsNewRelease, setUploadAsNewRelease] = useState(true);

  // Permission state
  const [permEmail, setPermEmail] = useState("");

  // Edit state
  const [editingSong, setEditingSong] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editGenre, setEditGenre] = useState("");

  useEffect(() => {
    if (!isAdmin && !isArtist) return;
    fetchData();
  }, [isAdmin, isArtist]);

  const fetchData = async () => {
    const { data: s, count: sc } = await supabase.from("songs").select("*", { count: "exact" }).order("created_at", { ascending: false });
    setSongs(s || []);

    const { data: p, count: uc } = await supabase.from("profiles").select("*", { count: "exact" });

    if (p) {
      const allRoles = await Promise.all(p.map(async (prof) => {
        const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", prof.user_id);
        return { ...prof, roles: roles?.map(r => r.role) || [] };
      }));
      setUsers(allRoles);
    }

    const totalPlays = (s || []).reduce((sum, song) => sum + (song.play_count || 0), 0);
    setStats({ songs: sc || 0, users: uc || 0, plays: totalPlays });
  };

  const uploadSong = async () => {
    if (!user || !audioFile || !title.trim()) return;

    // Validation
    if (!audioFile.type.startsWith('audio/')) {
      toast.error("Selecione um arquivo de áudio válido.");
      return;
    }
    if (audioFile.size > 100 * 1024 * 1024) {
      toast.error("Arquivo de áudio deve ter no máximo 100MB.");
      return;
    }
    if (coverFile && !coverFile.type.startsWith('image/')) {
      toast.error("Selecione uma imagem válida para a capa.");
      return;
    }
    if (coverFile && coverFile.size > 5 * 1024 * 1024) {
      toast.error("Imagem da capa deve ter no máximo 5MB.");
      return;
    }

    setUploading(true);
    try {
      const audioPath = `${user.id}/${Date.now()}_${audioFile.name}`;
      const { error: aErr } = await supabase.storage.from("audio").upload(audioPath, audioFile);
      if (aErr) {
        if (aErr.message.includes("Bucket not found")) {
          throw new Error("Erro: Bucket de áudio não encontrado. Entre em contato com o administrador.");
        } else {
          throw new Error("Erro no upload do áudio: " + aErr.message);
        }
      }
      const { data: audioUrl } = supabase.storage.from("audio").getPublicUrl(audioPath);

      let coverUrl = null;
      if (coverFile) {
        const coverPath = `${user.id}/${Date.now()}_${coverFile.name}`;
        const { error: cErr } = await supabase.storage.from("covers").upload(coverPath, coverFile);
        if (cErr) {
          if (cErr.message.includes("Bucket not found")) {
            throw new Error("Erro: Bucket de capas não encontrado. Entre em contato com o administrador.");
          } else {
            throw new Error("Erro no upload da capa: " + cErr.message);
          }
        }
        const { data: cu } = supabase.storage.from("covers").getPublicUrl(coverPath);
        coverUrl = cu.publicUrl;
      }

      const { error } = await supabase.from("songs").insert({
        title: title.trim(),
        artist_id: user.id,
        audio_url: audioUrl.publicUrl,
        cover_url: coverUrl,
        genre: genre.trim() || null,
        is_new_release: uploadAsNewRelease,
      });
      if (error) throw new Error("Erro ao salvar música: " + error.message);

      toast.success("Música enviada com sucesso!");
      setTitle(""); setGenre(""); setAudioFile(null); setCoverFile(null);
      fetchData();
    } catch (err: any) {
      toast.error(err.message);
    }
    setUploading(false);
  };

  const deleteSong = async (id: string) => {
    await supabase.from("songs").delete().eq("id", id);
    toast.success("Música excluída");
    fetchData();
  };

  const toggleSongFlag = async (id: string, flag: "is_featured" | "is_trending" | "is_new_release", current: boolean) => {
    const { error } = await supabase.from("songs").update({ [flag]: !current }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Atualizado!");
    setSongs(prev => prev.map(s => s.id === id ? { ...s, [flag]: !current } : s));
  };

  const updateSong = async (id: string) => {
    const { error } = await supabase.from("songs").update({
      title: editTitle.trim(),
      genre: editGenre.trim() || null,
    }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Música atualizada!");
    setEditingSong(null);
    fetchData();
  };

  const startEdit = (song: Song) => {
    setEditingSong(song.id);
    setEditTitle(song.title);
    setEditGenre(song.genre || "");
  };

  const grantArtistRole = async () => {
    if (!permEmail.trim()) return;
    const { data: p } = await supabase.from("profiles").select("user_id").eq("display_name", permEmail.trim()).single();
    if (!p) {
      toast.error("Usuário não encontrado. Use o nome de exibição.");
      return;
    }
    const { error } = await supabase.from("user_roles").insert({ user_id: p.user_id, role: "artist" as any });
    if (error) {
      if (error.code === "23505") toast.info("Usuário já é artista.");
      else toast.error(error.message);
      return;
    }
    toast.success("Permissão de artista concedida!");
    queryClient.invalidateQueries({ queryKey: ["is-artist", p.user_id] });
    setPermEmail("");
    fetchData();
  };

  const removeRole = async (userId: string, role: string) => {
    await supabase.from("user_roles").delete().eq("user_id", userId).eq("role", role as any);
    toast.success("Permissão removida");
    fetchData();
  };

  const deleteUser = async (userId: string, displayName: string) => {
    if (!confirm(`Tem certeza que deseja deletar o usuário "${displayName}"? Esta ação não pode ser desfeita.`)) return;

    try {
      // Delete user data in correct order (respecting foreign key constraints)
      await supabase.from("likes").delete().eq("user_id", userId);
      await supabase.from("follows").delete().or(`follower_id.eq.${userId},following_id.eq.${userId}`);
      await supabase.from("play_history").delete().eq("user_id", userId);
      const { data: ownedPlaylists } = await supabase
        .from("playlists")
        .select("id")
        .eq("owner_id", userId);
      const playlistIds = ownedPlaylists?.map((p) => p.id) || [];
      if (playlistIds.length > 0) {
        await supabase.from("playlist_songs").delete().in("playlist_id", playlistIds);
      }
      await supabase.from("playlists").delete().eq("owner_id", userId);
      await supabase.from("songs").delete().eq("artist_id", userId);
      await supabase.from("user_roles").delete().eq("user_id", userId);
      await supabase.from("profiles").delete().eq("user_id", userId);

      // Delete from auth.users (requires admin privileges)
      const { error } = await supabase.auth.admin.deleteUser(userId);
      if (error) throw error;

      toast.success(`Usuário "${displayName}" deletado com sucesso`);
      fetchData();
    } catch (error: any) {
      toast.error("Erro ao deletar usuário: " + error.message);
    }
  };

  if (!isAdmin && !isArtist) return <p className="text-destructive p-8 font-bold">Acesso negado. Apenas admins e artistas.</p>;

  const featuredSongs = songs.filter(s => s.is_featured);
  const trendingSongs = songs.filter(s => s.is_trending);
  const newReleaseSongs = songs.filter(s => s.is_new_release);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold flex items-center gap-2"><Shield className="w-6 h-6 text-primary" /> Painel Admin/Artista</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-card rounded-xl p-4 border border-border text-center">
          <Music className="w-5 h-5 mx-auto text-primary mb-1" />
          <p className="text-2xl font-bold">{stats.songs}</p>
          <p className="text-xs text-muted-foreground">Músicas</p>
        </div>
        <div className="bg-card rounded-xl p-4 border border-border text-center">
          <Users className="w-5 h-5 mx-auto text-primary mb-1" />
          <p className="text-2xl font-bold">{stats.users}</p>
          <p className="text-xs text-muted-foreground">Usuários</p>
        </div>
        <div className="bg-card rounded-xl p-4 border border-border text-center">
          <BarChart3 className="w-5 h-5 mx-auto text-primary mb-1" />
          <p className="text-2xl font-bold">{stats.plays}</p>
          <p className="text-xs text-muted-foreground">Reproduções</p>
        </div>
        <div className="bg-card rounded-xl p-4 border border-border text-center">
          <TrendingUp className="w-5 h-5 mx-auto text-primary mb-1" />
          <p className="text-2xl font-bold">{trendingSongs.length}</p>
          <p className="text-xs text-muted-foreground">Em Alta</p>
        </div>
      </div>

      <Tabs defaultValue="upload" className="w-full">
        <TabsList className="bg-card border border-border w-full flex-wrap justify-start h-auto gap-1 p-1">
          <TabsTrigger value="upload" className="text-xs sm:text-sm">Upload</TabsTrigger>
          <TabsTrigger value="songs" className="text-xs sm:text-sm">Músicas</TabsTrigger>
          <TabsTrigger value="destaques" className="text-xs sm:text-sm">Destaques</TabsTrigger>
          <TabsTrigger value="trending" className="text-xs sm:text-sm">Em Alta</TabsTrigger>
          <TabsTrigger value="releases" className="text-xs sm:text-sm">Lançamentos</TabsTrigger>
          <TabsTrigger value="users" className="text-xs sm:text-sm">Usuários</TabsTrigger>
          <TabsTrigger value="perms" className="text-xs sm:text-sm">Permissões</TabsTrigger>
        </TabsList>

        {/* Upload Tab */}
        <TabsContent value="upload" className="space-y-4 mt-4">
          <div className="bg-card rounded-xl p-4 border border-border space-y-3">
            <h3 className="font-semibold flex items-center gap-2"><Upload className="w-4 h-4" /> Enviar Música</h3>
            <Input placeholder="Título da música" value={title} onChange={(e) => setTitle(e.target.value)} className="bg-secondary border-border" />
            <Input placeholder="Gênero (ex: Pop, Rock, Hip-Hop)" value={genre} onChange={(e) => setGenre(e.target.value)} className="bg-secondary border-border" />
            <div>
              <label className="text-sm text-muted-foreground">Arquivo de áudio (MP3)</label>
              <Input type="file" accept="audio/*" onChange={(e) => setAudioFile(e.target.files?.[0] || null)} className="bg-secondary border-border mt-1" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">Capa (opcional)</label>
              <Input type="file" accept="image/*" onChange={(e) => setCoverFile(e.target.files?.[0] || null)} className="bg-secondary border-border mt-1" />
            </div>
            <div className="flex items-center gap-3">
              <Switch checked={uploadAsNewRelease} onCheckedChange={setUploadAsNewRelease} />
              <span className="text-sm text-muted-foreground">Marcar como lançamento</span>
            </div>
            <Button onClick={uploadSong} disabled={uploading || !title.trim() || !audioFile}>
              {uploading ? "Enviando..." : "Enviar Música"}
            </Button>
          </div>
        </TabsContent>

        {/* All Songs Tab */}
        <TabsContent value="songs" className="mt-4">
          <div className="bg-card rounded-xl border border-border divide-y divide-border">
            {songs.map((s) => (
              <div key={s.id} className="p-3 space-y-2">
                {editingSong === s.id ? (
                  <div className="flex flex-col gap-2">
                    <Input value={editTitle} onChange={e => setEditTitle(e.target.value)} className="bg-secondary border-border" placeholder="Título" />
                    <Input value={editGenre} onChange={e => setEditGenre(e.target.value)} className="bg-secondary border-border" placeholder="Gênero" />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => updateSong(s.id)}><Check className="w-3 h-3 mr-1" /> Salvar</Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditingSong(null)}><X className="w-3 h-3 mr-1" /> Cancelar</Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium truncate">{s.title}</p>
                        {s.genre && <Badge variant="secondary" className="text-[10px]"><Tag className="w-3 h-3 mr-1" />{s.genre}</Badge>}
                      </div>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="text-xs text-muted-foreground">▶ {s.play_count || 0}</span>
                        {s.is_featured && <Badge className="text-[10px] bg-yellow-500/20 text-yellow-400 border-yellow-500/30"><Star className="w-3 h-3 mr-1" />Destaque</Badge>}
                        {s.is_trending && <Badge className="text-[10px] bg-orange-500/20 text-orange-400 border-orange-500/30"><TrendingUp className="w-3 h-3 mr-1" />Em Alta</Badge>}
                        {s.is_new_release && <Badge className="text-[10px] bg-green-500/20 text-green-400 border-green-500/30"><Sparkles className="w-3 h-3 mr-1" />Lançamento</Badge>}
                      </div>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <Button size="sm" variant="ghost" onClick={() => startEdit(s)}><Edit2 className="w-4 h-4" /></Button>
                      <Button size="sm" variant="ghost" onClick={() => deleteSong(s.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {songs.length === 0 && <p className="p-4 text-muted-foreground text-center">Nenhuma música.</p>}
          </div>
        </TabsContent>

        {/* Featured / Destaques Tab */}
        <TabsContent value="destaques" className="mt-4 space-y-3">
          <div className="bg-card rounded-xl p-4 border border-border">
            <h3 className="font-semibold flex items-center gap-2 mb-3"><Star className="w-4 h-4 text-yellow-400" /> Músicas em Destaque</h3>
            <p className="text-xs text-muted-foreground mb-4">Músicas em destaque aparecem na seção especial da Home.</p>
            <div className="divide-y divide-border">
              {songs.map((s) => (
                <div key={s.id} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3 min-w-0">
                    {s.cover_url && <img src={s.cover_url} className="w-8 h-8 rounded object-cover" alt="" />}
                    <span className="text-sm truncate">{s.title}</span>
                  </div>
                  <Switch checked={!!s.is_featured} onCheckedChange={() => toggleSongFlag(s.id, "is_featured", !!s.is_featured)} />
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Trending / Em Alta Tab */}
        <TabsContent value="trending" className="mt-4 space-y-3">
          <div className="bg-card rounded-xl p-4 border border-border">
            <h3 className="font-semibold flex items-center gap-2 mb-3"><TrendingUp className="w-4 h-4 text-orange-400" /> Músicas em Alta</h3>
            <p className="text-xs text-muted-foreground mb-4">Marque músicas como "Em Alta" para aparecerem na seção de tendências.</p>
            <div className="divide-y divide-border">
              {songs.map((s) => (
                <div key={s.id} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3 min-w-0">
                    {s.cover_url && <img src={s.cover_url} className="w-8 h-8 rounded object-cover" alt="" />}
                    <div className="min-w-0">
                      <span className="text-sm truncate block">{s.title}</span>
                      <span className="text-xs text-muted-foreground">▶ {s.play_count || 0}</span>
                    </div>
                  </div>
                  <Switch checked={!!s.is_trending} onCheckedChange={() => toggleSongFlag(s.id, "is_trending", !!s.is_trending)} />
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* New Releases / Lançamentos Tab */}
        <TabsContent value="releases" className="mt-4 space-y-3">
          <div className="bg-card rounded-xl p-4 border border-border">
            <h3 className="font-semibold flex items-center gap-2 mb-3"><Sparkles className="w-4 h-4 text-green-400" /> Lançamentos</h3>
            <p className="text-xs text-muted-foreground mb-4">Marque músicas como lançamento para aparecerem na seção de novidades.</p>
            <div className="divide-y divide-border">
              {songs.map((s) => (
                <div key={s.id} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3 min-w-0">
                    {s.cover_url && <img src={s.cover_url} className="w-8 h-8 rounded object-cover" alt="" />}
                    <span className="text-sm truncate">{s.title}</span>
                  </div>
                  <Switch checked={!!s.is_new_release} onCheckedChange={() => toggleSongFlag(s.id, "is_new_release", !!s.is_new_release)} />
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users" className="mt-4">
          <div className="bg-card rounded-xl border border-border divide-y divide-border">
            {users.map((u) => {
              const isSelf = u.user_id === user?.id;
              return (
                <div key={u.id} className="flex items-center justify-between p-3 gap-3">
                  <div>
                    <p className="font-medium break-all">{u.display_name}</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {u.roles?.map((r) => {
                        const label =
                          r === "admin" ? "admin" :
                          r === "artist" ? "artist" :
                          r === "user" ? "user" : r;
                        const baseClass =
                          r === "admin"
                            ? "bg-primary/20 text-primary"
                            : r === "artist"
                              ? "bg-blue-500/20 text-blue-400"
                              : "bg-muted text-muted-foreground";

                        return (
                          <span
                            key={`${u.user_id}-${r}`}
                            className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${baseClass}`}
                          >
                            {label}
                            {/* Permite remover papéis extras como 'artist', mas nunca 'admin' ou 'user' */}
                            {r !== "user" && r !== "admin" && (
                              <button
                                type="button"
                                onClick={() => removeRole(u.user_id, r)}
                                className="ml-1 text-[10px] hover:text-destructive"
                              >
                                ×
                              </button>
                            )}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {/* Botão para deletar usuário inteiro (apenas admins e nunca o próprio admin) */}
                    {isAdmin && !u.roles?.includes("admin") && !isSelf && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteUser(u.user_id, u.display_name)}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </TabsContent>

        {/* Permissions Tab */}
        <TabsContent value="perms" className="mt-4 space-y-3">
          <div className="bg-card rounded-xl p-4 border border-border space-y-3">
            <h3 className="font-semibold">Dar permissão de artista</h3>
            <p className="text-sm text-muted-foreground">Digite o nome de exibição do usuário</p>
            <div className="flex gap-2">
              <Input placeholder="Nome de exibição" value={permEmail} onChange={(e) => setPermEmail(e.target.value)} className="bg-secondary border-border" />
              <Button onClick={grantArtistRole}>Conceder</Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminPage;
