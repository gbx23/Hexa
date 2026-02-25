import { createContext, useContext, useState, useRef, useCallback, ReactNode, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Song = Database["public"]["Tables"]["songs"]["Row"] & {
  artist_name?: string;
  is_verified?: boolean;
};

interface PlayerContextType {
  currentSong: Song | null;
  queue: Song[];
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  playSong: (song: Song, queue?: Song[]) => void;
  togglePlay: () => void;
  seekTo: (time: number) => void;
  setVolume: (vol: number) => void;
  nextSong: () => void;
  prevSong: () => void;
}

const PlayerContext = createContext<PlayerContextType>({} as PlayerContextType);

export const usePlayer = () => useContext(PlayerContext);

export const PlayerProvider = ({ children }: { children: ReactNode }) => {
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [queue, setQueue] = useState<Song[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.7);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playTracked = useRef(false);

  useEffect(() => {
    const audio = new Audio();
    audio.volume = 0.7;
    audio.addEventListener("timeupdate", () => setCurrentTime(audio.currentTime));
    audio.addEventListener("loadedmetadata", () => setDuration(audio.duration));
    audio.addEventListener("ended", () => {
      // auto next
      setIsPlaying(false);
    });
    audioRef.current = audio;
    return () => { audio.pause(); audio.src = ""; };
  }, []);

  const trackPlay = useCallback(async (songId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from("play_history").insert({ song_id: songId, user_id: user.id });
    await supabase.rpc("has_role", { _user_id: user.id, _role: "user" as any }).then(() => {
      // increment play_count on songs
      supabase.from("songs").select("play_count").eq("id", songId).single().then(({ data }) => {
        if (data) {
          supabase.from("songs").update({ play_count: (data.play_count || 0) + 1 }).eq("id", songId);
        }
      });
    });
  }, []);

  const playSong = useCallback((song: Song, newQueue?: Song[]) => {
    if (!audioRef.current) return;
    const audio = audioRef.current;
    audio.src = song.audio_url;
    audio.play();
    setCurrentSong(song);
    setIsPlaying(true);
    playTracked.current = false;
    if (newQueue) setQueue(newQueue);

    // Track play after 5 seconds
    setTimeout(() => {
      if (!playTracked.current) {
        playTracked.current = true;
        trackPlay(song.id);
      }
    }, 5000);
  }, [trackPlay]);

  const togglePlay = useCallback(() => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  }, [isPlaying]);

  const seekTo = useCallback((time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  }, []);

  const setVolume = useCallback((vol: number) => {
    if (audioRef.current) audioRef.current.volume = vol;
    setVolumeState(vol);
  }, []);

  const nextSong = useCallback(() => {
    if (!currentSong || queue.length === 0) return;
    const idx = queue.findIndex(s => s.id === currentSong.id);
    const next = queue[(idx + 1) % queue.length];
    if (next) playSong(next);
  }, [currentSong, queue, playSong]);

  const prevSong = useCallback(() => {
    if (!currentSong || queue.length === 0) return;
    const idx = queue.findIndex(s => s.id === currentSong.id);
    const prev = queue[(idx - 1 + queue.length) % queue.length];
    if (prev) playSong(prev);
  }, [currentSong, queue, playSong]);

  return (
    <PlayerContext.Provider value={{ currentSong, queue, isPlaying, currentTime, duration, volume, playSong, togglePlay, seekTo, setVolume, nextSong, prevSong }}>
      {children}
    </PlayerContext.Provider>
  );
};
