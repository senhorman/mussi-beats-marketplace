import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Beat } from "./types";

interface Ctx {
  current: Beat | null;
  playing: boolean;
  loading: boolean;
  error: boolean;
  time: number;
  duration: number;
  volume: number;
  toggle: (b: Beat) => void;
  seek: (s: number) => void;
  setVolume: (v: number) => void;
  retry: () => void;
  isPlaying: (id: string) => boolean;
}
const PlayerCtx = createContext<Ctx | null>(null);

export function PlayerProvider({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLAudioElement | null>(null);
  const [current, setCurrent] = useState<Beat | null>(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVol] = useState(0.8);

  useEffect(() => {
    const a = new Audio();
    a.preload = "metadata";
    a.volume = 0.8;
    ref.current = a;
    const on = (e: string, f: () => void) => a.addEventListener(e, f);
    on("play", () => setPlaying(true));
    on("pause", () => setPlaying(false));
    on("ended", () => setPlaying(false));
    on("waiting", () => setLoading(true));
    on("canplay", () => setLoading(false));
    on("playing", () => setLoading(false));
    on("timeupdate", () => setTime(a.currentTime));
    on("loadedmetadata", () => setDuration(a.duration));
    on("error", () => {
      setError(true);
      setLoading(false);
      setPlaying(false);
    });
    return () => {
      a.pause();
      a.src = "";
    };
  }, []);

  const start = useCallback((a: HTMLAudioElement) => {
    setError(false);
    a.play().catch((e) => {
      if (e?.name !== "AbortError") setError(true);
    });
  }, []);

  const toggle = useCallback(
    (b: Beat) => {
      const a = ref.current;
      if (!a) return;
      if (current?.id === b.id && !error) {
        if (a.paused) start(a);
        else a.pause();
        return;
      }
      a.pause();
      setCurrent(b);
      setTime(0);
      setDuration(b.durationSec);
      if (!b.previewUrl) {
        setError(true);
        return;
      }
      a.src = b.previewUrl;
      setLoading(true);
      start(a);
    },
    [current, error, start],
  );

  const retry = useCallback(() => {
    const a = ref.current;
    if (!a || !current?.previewUrl) return;
    a.src = current.previewUrl;
    a.load();
    start(a);
  }, [current, start]);

  const seek = useCallback((s: number) => {
    if (ref.current) ref.current.currentTime = s;
  }, []);
  const setVolume = useCallback((v: number) => {
    setVol(v);
    if (ref.current) ref.current.volume = v;
  }, []);
  const isPlaying = useCallback((id: string) => current?.id === id && playing, [current, playing]);

  return (
    <PlayerCtx.Provider
      value={{ current, playing, loading, error, time, duration, volume, toggle, seek, setVolume, retry, isPlaying }}
    >
      {children}
    </PlayerCtx.Provider>
  );
}

export function usePlayer() {
  const c = useContext(PlayerCtx);
  if (!c) throw new Error("usePlayer outside provider");
  return c;
}
