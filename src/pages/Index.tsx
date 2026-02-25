import { useSongs } from "@/hooks/useSongs";
import { SongCard } from "@/components/songs/SongCard";
import { Music } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const SectionHeader = ({ icon: Icon, label, className = "" }: { icon: any; label: string; className?: string }) => (
  <div className={`flex items-center gap-2.5 mb-5 ${className}`}>
    <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center">
      <Icon className="w-4 h-4 text-primary" />
    </div>
    <h2 className="text-xl font-bold">{label}</h2>
  </div>
);

const CardGrid = ({ children }: { children: React.ReactNode }) => (
  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
    {children}
  </div>
);

const AnimatedCard = ({ children, index }: { children: React.ReactNode; index: number }) => (
  <div
    className="animate-fade-in-up"
    style={{ animationDelay: `${index * 60}ms` }}
  >
    {children}
  </div>
);

const Index = () => {
  const { profile, loading: authLoading, user } = useAuth();
  const { data: songs, isLoading, error } = useSongs(20);

  console.log('Index: Render - authLoading:', authLoading, 'songs:', songs?.length, 'error:', error);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Olá";
    if (h < 18) return "Tudo bem boss";
    return "Boa";
  };

  // Show loading if auth is still loading
  if (authLoading) {
    console.log('Index: Showing auth loading screen');
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  console.log('Index: Rendering main content');
  return (
    <div className="space-y-10 pb-8">
      {/* Hero greeting */}
      <div className="animate-fade-in-up">
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
          {greeting()}{profile?.display_name ? `, ${profile.display_name}` : ""} 👋
        </h1>
        <p className="text-muted-foreground mt-1.5 text-base">
          Descubra novas músicas e ouça suas favoritas.
        </p>
      </div>

      {/* Recent songs */}
      <section className="animate-fade-in-up" style={{ animationDelay: "150ms" }}>
        <SectionHeader icon={Music} label="Adicionadas recentemente" />
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-muted-foreground">Carregando músicas...</p>
            </div>
          </div>
        ) : error ? (
          <div className="text-center py-16 rounded-2xl bg-card/50 border border-border/50">
            <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center mx-auto mb-4">
              <Music className="w-8 h-8 text-red-500" />
            </div>
            <p className="text-lg font-medium mb-1">Erro ao carregar músicas</p>
            <p className="text-muted-foreground text-sm">Verifique sua conexão com a internet</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
            >
              Tentar novamente
            </button>
          </div>
        ) : songs && songs.length > 0 ? (
          <CardGrid>
            {songs.slice(0, 10).map((song, i) => (
              <AnimatedCard key={song.id} index={i}>
                <SongCard song={song} queue={songs} />
              </AnimatedCard>
            ))}
          </CardGrid>
        ) : (
          <div className="text-center py-16 rounded-2xl bg-card/50 border border-border/50">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Music className="w-8 h-8 text-primary" />
            </div>
            <p className="text-lg font-medium mb-1">Nenhuma música ainda</p>
            <p className="text-muted-foreground text-sm">Faça upload da primeira música no painel admin!</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default Index;