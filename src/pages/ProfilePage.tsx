import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useIsArtist } from "@/hooks/useArtistVerified";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { LogOut, Settings, UserPlus, UserMinus, Camera } from "lucide-react";
import { toast } from "sonner";
import { SongRow } from "@/components/songs/SongRow";
import type { Database } from "@/integrations/supabase/types";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];
type Song = Database["public"]["Tables"]["songs"]["Row"] & { artist_name?: string; is_verified?: boolean };

const ProfilePage = () => {
  const { userId } = useParams<{ userId: string }>();
  const { user, profile: myProfile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const isOwnProfile = !userId || userId === user?.id;
  const targetUserId = userId || user?.id;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  const { data: isArtist } = useIsArtist(targetUserId || '');

  const [profile, setProfile] = useState<Profile | null>(null);
  const [songs, setSongs] = useState<Song[]>([]);
  const [followerCount, setFollowerCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [isFollowing, setIsFollowing] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editBio, setEditBio] = useState("");
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  // Upload states
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadGenre, setUploadGenre] = useState("");
  const [uploadAudioFile, setUploadAudioFile] = useState<File | null>(null);
  const [uploadCoverFile, setUploadCoverFile] = useState<File | null>(null);
  const [uploadUploading, setUploadUploading] = useState(false);
  const [uploadAudioFileName, setUploadAudioFileName] = useState("");
  const [uploadCoverFileName, setUploadCoverFileName] = useState("");
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [bannerFileName, setBannerFileName] = useState("");
  const [uploadingBanner, setUploadingBanner] = useState(false);

  useEffect(() => {
    // Simple condition: only fetch when we have targetUserId and auth is ready
    if (!targetUserId || authLoading) {
      return;
    }

    const fetch = async () => {
      try {
        setLoading(true);

        // Fetch profile
        const { data: p } = await supabase
          .from("profiles")
          .select("*")
          .eq("user_id", targetUserId)
          .maybeSingle();

        let finalProfile = p;
        if (!p && isOwnProfile) {
          // Create profile if it doesn't exist
          const displayName = user?.user_metadata?.display_name || user?.email || 'User';
          const { data: newP } = await supabase
            .from("profiles")
            .insert({ user_id: targetUserId, display_name: displayName })
            .select()
            .single();

          finalProfile = newP;
          setEditName(newP.display_name);
          setEditBio(newP.bio || "");
        } else if (p) {
          setEditName(p.display_name);
          setEditBio(p.bio || "");
        }

        setProfile(finalProfile);

        // Load other data in parallel
        const [songsRes, roleRes, followerRes, followingRes] = await Promise.all([
          supabase.from("songs").select("*").eq("artist_id", targetUserId),
          supabase.from("user_roles").select("user_id").eq("user_id", targetUserId).eq("role", "artist").maybeSingle(),
          supabase.from("follows").select("id", { count: "exact" }).eq("following_id", targetUserId),
          supabase.from("follows").select("id", { count: "exact" }).eq("follower_id", targetUserId)
        ]);

        // Set songs
        const verified = !!roleRes.data;
        setSongs((songsRes.data || []).map(song => ({
          ...song,
          artist_name: finalProfile?.display_name || "Artista",
          is_verified: verified
        })));

        // Set counts
        setFollowerCount(followerRes.count || 0);
        setFollowingCount(followingRes.count || 0);

        // Check follow status
        if (user && !isOwnProfile) {
          const { data: f } = await supabase
            .from("follows")
            .select("id")
            .eq("follower_id", user.id)
            .eq("following_id", targetUserId)
            .maybeSingle();
          setIsFollowing(!!f);
        }

        setLoading(false);

      } catch (error) {
        console.error('ProfilePage: Error:', error);
        setLoading(false);
      }
    };

    fetch();
  }, [targetUserId, authLoading]); // Removed user and isOwnProfile from dependencies

  const toggleFollow = async () => {
    if (!user || !targetUserId) return;
    if (isFollowing) {
      await supabase.from("follows").delete().eq("follower_id", user.id).eq("following_id", targetUserId);
      setFollowerCount(c => c - 1);
    } else {
      await supabase.from("follows").insert({ follower_id: user.id, following_id: targetUserId });
      setFollowerCount(c => c + 1);
    }
    setIsFollowing(!isFollowing);
  };

  const saveProfile = async () => {
    if (!user) return;
    await supabase.from("profiles").update({ display_name: editName, bio: editBio }).eq("user_id", user.id);
    toast.success("Perfil atualizado!");
    setEditing(false);
    setProfile(p => p ? { ...p, display_name: editName, bio: editBio } : p);
  };

  const uploadSong = async () => {
    if (!user || !uploadAudioFile || !uploadTitle.trim()) return;

    // Validation
    if (!uploadAudioFile.type.startsWith('audio/')) {
      toast.error("Selecione um arquivo de áudio válido.");
      return;
    }
    if (uploadAudioFile.size > 100 * 1024 * 1024) {
      toast.error("Arquivo de áudio deve ter no máximo 100MB.");
      return;
    }
    if (uploadCoverFile && !uploadCoverFile.type.startsWith('image/')) {
      toast.error("Selecione uma imagem válida para a capa.");
      return;
    }
    if (uploadCoverFile && uploadCoverFile.size > 5 * 1024 * 1024) {
      toast.error("Imagem da capa deve ter no máximo 5MB.");
      return;
    }

    setUploadUploading(true);
    try {
      const audioPath = `${user.id}/${Date.now()}_${uploadAudioFile.name}`;
      const { error: aErr } = await supabase.storage.from("audio").upload(audioPath, uploadAudioFile);
      if (aErr) throw new Error("Erro no upload do áudio: " + aErr.message);
      const { data: audioUrl } = supabase.storage.from("audio").getPublicUrl(audioPath);

      let coverUrl = null;
      if (uploadCoverFile) {
        const coverPath = `${user.id}/${Date.now()}_${uploadCoverFile.name}`;
        const { error: cErr } = await supabase.storage.from("covers").upload(coverPath, uploadCoverFile);
        if (cErr) throw new Error("Erro no upload da capa: " + cErr.message);
        const { data: cu } = supabase.storage.from("covers").getPublicUrl(coverPath);
        coverUrl = cu.publicUrl;
      }

      const { data: newSong, error } = await supabase.from("songs").insert({
        title: uploadTitle.trim(),
        artist_id: user.id,
        audio_url: audioUrl.publicUrl,
        cover_url: coverUrl,
        genre: uploadGenre.trim() || null,
      }).select().single();
      if (error) throw new Error("Erro ao salvar música: " + error.message);

      toast.success("Música enviada com sucesso!");
      setUploadTitle(""); setUploadGenre(""); setUploadAudioFile(null); setUploadCoverFile(null);
      setUploadAudioFileName(""); setUploadCoverFileName("");
      // Add to songs list
      setSongs(prev => [newSong, ...prev]);
    } catch (err: any) {
      toast.error(err.message);
    }
    setUploadUploading(false);
  };

  const uploadBanner = async (file?: File) => {
    const fileToUpload = file || bannerFile;
    if (!fileToUpload || !user) return;

    if (!fileToUpload.type.startsWith('image/')) {
      toast.error("Selecione uma imagem válida.");
      return;
    }
    if (fileToUpload.size > 5 * 1024 * 1024) {
      toast.error("Imagem deve ter no máximo 5MB.");
      return;
    }

    setUploadingBanner(true);
    const path = `${user.id}/banner.${fileToUpload.name.split('.').pop()}`;

    const { error: uploadError } = await supabase.storage
      .from("banners")
      .upload(path, fileToUpload, { upsert: true });

    if (uploadError) {
      console.error("Banner upload error:", uploadError);
      if (uploadError.message.includes("Bucket not found")) {
        toast.error("Erro: Bucket de banners não encontrado. Entre em contato com o administrador.");
      } else {
        toast.error("Erro no upload: " + uploadError.message);
      }
      setUploadingBanner(false);
      return;
    }

    const { data: urlData } = supabase.storage.from("banners").getPublicUrl(path);
    const bannerUrl = urlData.publicUrl + "?t=" + Date.now();

    await supabase.from("profiles").update({ banner_url: bannerUrl }).eq("user_id", user.id);
    setProfile(p => p ? { ...p, banner_url: bannerUrl } : p);
    toast.success("Banner atualizado!");
    setUploadingBanner(false);
    setBannerFile(null);
    setBannerFileName("");
  };

  const uploadAvatar = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Selecione uma imagem");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Imagem deve ter no máximo 5MB");
      return;
    }

    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `${user.id}/avatar.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(path, file, { upsert: true });

    if (uploadError) {
      console.error("Avatar upload error:", uploadError);
      if (uploadError.message.includes("Bucket not found")) {
        toast.error("Erro: Bucket de avatares não encontrado. Entre em contato com o administrador.");
      } else {
        toast.error("Erro no upload: " + uploadError.message);
      }
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage.from("avatars").getPublicUrl(path);
    const avatarUrl = urlData.publicUrl + "?t=" + Date.now();

    await supabase.from("profiles").update({ avatar_url: avatarUrl }).eq("user_id", user.id);
    setProfile(p => p ? { ...p, avatar_url: avatarUrl } : p);
    toast.success("Foto atualizada!");
    setUploading(false);
  };

  // Safety timeout to prevent infinite loading
  useEffect(() => {
    if (loading) {
      const timeout = setTimeout(() => {
        console.warn('ProfilePage: Loading timeout reached, forcing loading to false');
        setLoading(false);
      }, 10000); // 10 seconds timeout

      return () => clearTimeout(timeout);
    }
  }, [loading]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando perfil...</p>
        </div>
      </div>
    );
  }

  if (!profile) return <p className="text-muted-foreground p-8">Perfil não encontrado.</p>;

  return (
    <div className="space-y-8">
      {/* Profile Header */}
      <div className="relative">
        {/* Banner area */}
        <div className={`h-32 md:h-44 rounded-xl relative overflow-hidden ${profile.banner_url ? '' : `bg-gradient-to-br ${isArtist ? 'from-purple-500/30 via-pink-500/20 to-orange-500/30' : 'from-primary/30 via-primary/10 to-accent'}`}`}>
          {profile.banner_url && (
            <img src={profile.banner_url} alt="Banner" className="w-full h-full object-cover" />
          )}
          {isArtist && !profile.banner_url && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-pulse" />
          )}
          {isArtist && (
            <div className="absolute bottom-4 left-4 md:bottom-6 md:left-6">
              <h1 className="text-2xl md:text-4xl font-bold text-white drop-shadow-lg">{profile.display_name}</h1>
              <p className="text-sm md:text-base text-white/80 drop-shadow">Artista Verificado</p>
            </div>
          )}
          {isOwnProfile && (
            <button
              onClick={() => bannerInputRef.current?.click()}
              disabled={uploadingBanner}
              className="absolute top-4 right-4 bg-black/50 text-white px-3 py-1 rounded hover:bg-black/70 transition-colors"
            >
              {uploadingBanner ? "..." : "Alterar Banner"}
            </button>
          )}
        </div>
        
        {/* Profile info overlapping banner */}
        <div className="px-4 -mt-14 md:-mt-16">
          <div className="flex flex-col sm:flex-row items-start gap-4">
            {/* Avatar */}
            <div className="relative group">
              <div className="w-28 h-28 md:w-32 md:h-32 rounded-full bg-card border-4 border-background flex items-center justify-center overflow-hidden text-4xl flex-shrink-0 shadow-lg">
                {profile.avatar_url ? (
                  <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  "👤"
                )}
              </div>
              {isOwnProfile && (
                <>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                  >
                    <Camera className="w-6 h-6 text-white" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={uploadAvatar}
                    className="hidden"
                  />
                </>
              )}
            </div>
            <input
              ref={bannerInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setBannerFile(file);
                  setBannerFileName(file.name);
                  uploadBanner(file); // Pass file directly
                }
              }}
              className="hidden"
            />

            {/* Info */}
            <div className="flex-1 min-w-0 pt-2 sm:pt-6">
              <h1 className="text-2xl md:text-3xl font-bold truncate flex items-center gap-2">
                {profile.display_name}
                {isArtist && <VerifiedBadge size="lg" />}
              </h1>
              {profile.bio && (
                <p className="text-muted-foreground text-sm mt-1 max-w-lg">{profile.bio}</p>
              )}
              <div className="flex gap-5 mt-3 text-sm text-muted-foreground">
                <span><strong className="text-foreground">{followerCount}</strong> seguidores</span>
                <span><strong className="text-foreground">{followingCount}</strong> seguindo</span>
                <span><strong className="text-foreground">{songs.length}</strong> músicas</span>
              </div>
              <div className="flex gap-2 mt-4">
                {isOwnProfile ? (
                  <>
                    <Button size="sm" variant="outline" onClick={() => setEditing(!editing)}>
                      <Settings className="w-4 h-4 mr-1" /> Editar perfil
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => { signOut(); navigate("/auth"); }}>
                      <LogOut className="w-4 h-4 mr-1" /> Sair
                    </Button>
                  </>
                ) : (
                  <Button size="sm" variant={isFollowing ? "outline" : "default"} onClick={toggleFollow}>
                    {isFollowing ? <><UserMinus className="w-4 h-4 mr-1" /> Seguindo</> : <><UserPlus className="w-4 h-4 mr-1" /> Seguir</>}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Form */}
      {editing && (
        <div className="bg-card rounded-xl p-4 space-y-3 border border-border">
          <Input value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="Nome" className="bg-secondary border-border" />
          <Textarea value={editBio} onChange={(e) => setEditBio(e.target.value)} placeholder="Bio" className="bg-secondary border-border" />
          <div className="flex gap-2">
            <Button onClick={saveProfile}>Salvar</Button>
            <Button variant="ghost" onClick={() => setEditing(false)}>Cancelar</Button>
          </div>
        </div>
      )}

      {/* Songs Section */}
      {songs.length > 0 && (
        <section>
          <h2 className="text-xl font-bold mb-3">
            {isArtist ? "🎵 Músicas" : "Músicas"}
          </h2>
          <div className="bg-card rounded-xl p-2">
            {songs.map((song, i) => (
              <SongRow key={song.id} song={song} index={i} queue={songs} />
            ))}
          </div>
        </section>
      )}

      {songs.length === 0 && !isOwnProfile && (
        <p className="text-muted-foreground text-center py-8">Este usuário ainda não tem músicas.</p>
      )}

      {/* Upload Section for Artists */}
      {isOwnProfile && isArtist && (
        <section>
          <h2 className="text-xl font-bold mb-3">📤 Enviar Música</h2>
          <div className="bg-card rounded-xl p-4 space-y-3 border border-border">
            <Input
              value={uploadTitle}
              onChange={(e) => setUploadTitle(e.target.value)}
              placeholder="Título da música"
              className="bg-secondary border-border"
            />
            <Input
              value={uploadGenre}
              onChange={(e) => setUploadGenre(e.target.value)}
              placeholder="Gênero (opcional)"
              className="bg-secondary border-border"
            />
            <div>
              <label className="block text-sm font-medium mb-1">Arquivo de Áudio</label>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => audioInputRef.current?.click()}>
                  Selecionar Arquivo
                </Button>
                <input
                  ref={audioInputRef}
                  type="file"
                  accept="audio/*"
                  onChange={(e) => {
                    const file = (e.target as HTMLInputElement).files?.[0];
                    if (file) {
                      setUploadAudioFile(file);
                      setUploadAudioFileName(file.name);
                    } else {
                      setUploadAudioFile(null);
                      setUploadAudioFileName("");
                    }
                  }}
                  style={{ display: 'none' }}
                />
              </div>
              <p className="text-sm text-muted-foreground mt-1">{uploadAudioFileName || "Nenhum arquivo selecionado"}</p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Capa (opcional)</label>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => coverInputRef.current?.click()}>
                  Selecionar Imagem
                </Button>
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = (e.target as HTMLInputElement).files?.[0];
                    if (file) {
                      setUploadCoverFile(file);
                      setUploadCoverFileName(file.name);
                    } else {
                      setUploadCoverFile(null);
                      setUploadCoverFileName("");
                    }
                  }}
                  style={{ display: 'none' }}
                />
              </div>
              <p className="text-sm text-muted-foreground mt-1">{uploadCoverFileName || "Nenhuma imagem selecionada"}</p>
            </div>
            <Button onClick={uploadSong} disabled={uploadUploading}>
              {uploadUploading ? "Enviando..." : "Enviar Música"}
            </Button>
          </div>
        </section>
      )}
    </div>
  );
};

export default ProfilePage;
