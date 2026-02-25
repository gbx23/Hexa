import { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { BottomNav } from "./BottomNav";
import { MusicPlayer } from "../player/MusicPlayer";
import { usePlayer } from "@/contexts/PlayerContext";

export const MainLayout = ({ children }: { children: ReactNode }) => {
  const { currentSong } = usePlayer();

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop sidebar */}
      <Sidebar />

      {/* Main content */}
      <main className={`flex-1 overflow-y-auto ${currentSong ? 'pb-40 md:pb-24' : 'pb-20 md:pb-0'}`}>
        <div className="min-h-full p-4 md:p-6">
          {children}
        </div>
      </main>

      {/* Music player bar */}
      {currentSong && <MusicPlayer />}

      {/* Mobile bottom nav */}
      <BottomNav />
    </div>
  );
};
