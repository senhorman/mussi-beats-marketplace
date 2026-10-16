import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Beat } from "./types";
import { parseYoutubeId } from "./youtube";

/** Minimal shape of the YouTube IFrame API player we rely on. */
interface YTPlayer {
  loadVideoById?: (id: string) => void;
  playVideo?: () => void;
  pauseVideo?: () => void;
  seekTo?: (seconds: number, allowSeekAhead: boolean) => void;
  setVolume?: (volume: number) => void;
  getCurrentTime?: () => number;
  getDuration?: () => number;
  destroy?: () => void;
}

interface YTNamespace {
  YT?: { Player: new (el: HTMLElement, opts: unknown) => YTPlayer };
  onYouTubeIframeAPIReady?: () => void;
}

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

type Source = { kind: "youtube"; id: string } | { kind: "audio"; url: string } | { kind: "none" };

function sourceFor(beat: Beat | null): Source {
  if (!beat) return { kind: "none" };
  const ytid = parseYoutubeId(beat.youtubeId);
  if (ytid) return { kind: "youtube", id: ytid };
  if (beat.previewUrl) return { kind: "audio", url: beat.previewUrl };
  return { kind: "none" };
}

let ytApiPromise: Promise<void> | null = null;
function loadYoutubeApi(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("no window"));
  const w = window as unknown as YTNamespace;
  if (w.YT && w.YT.Player) return Promise.resolve();
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<void>((resolve, reject) => {
    w.onYouTubeIframeAPIReady = () => resolve();
    let script = document.getElementById("mussi-yt-api") as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.id = "mussi-yt-api";
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.onerror = () => reject(new Error("YouTube API failed to load"));
      document.head.appendChild(script);
    }
  });
  return ytApiPromise;
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ytRef = useRef<YTPlayer | null>(null);
  const ytHostRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<"audio" | "youtube" | null>(null);
  const currentRef = useRef<Beat | null>(null);
  const playingRef = useRef(false);
  const volumeRef = useRef(0.8);

  const [current, setCurrent] = useState<Beat | null>(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVol] = useState(0.8);

  // Keep refs in sync so callbacks never read stale state.
  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);
  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  // Shared audio element for direct-file previews (demo/official files).
  useEffect(() => {
    const a = new Audio();
    a.preload = "metadata";
    a.volume = 0.8;
    audioRef.current = a;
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

  // Poll the YouTube player for time/duration while it is the active engine.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const id = window.setInterval(() => {
      if (engineRef.current !== "youtube" || !ytRef.current) return;
      try {
        const t = ytRef.current.getCurrentTime?.();
        if (typeof t === "number" && Number.isFinite(t)) setTime(t);
        const d = ytRef.current.getDuration?.();
        if (typeof d === "number" && d > 0) setDuration(d);
      } catch {
        /* player not ready yet */
      }
    }, 250);
    return () => window.clearInterval(id);
  }, []);

  const startAudio = useCallback((a: HTMLAudioElement) => {
    setError(false);
    a.play().catch((e: { name?: string } | null) => {
      if (e?.name !== "AbortError") setError(true);
    });
  }, []);

  const ensureAudioStopped = useCallback(() => {
    const a = audioRef.current;
    if (a) a.pause();
  }, []);

  const ensureYoutubeStopped = useCallback(() => {
    ytRef.current?.pauseVideo?.();
  }, []);

  const playYoutube = useCallback((videoId: string) => {
    setError(false);
    setLoading(true);
    void loadYoutubeApi()
      .then(() => {
        const w = window as unknown as YTNamespace;
        const Player = w.YT?.Player;
        if (!Player) throw new Error("YouTube API unavailable");

        if (!ytRef.current) {
          ytRef.current = new Player(ytHostRef.current as HTMLElement, {
            height: "200",
            width: "200",
            videoId,
            playerVars: {
              autoplay: 1,
              controls: 0,
              disablekb: 1,
              modestbranding: 1,
              rel: 0,
              playsinline: 1,
              iv_load_policy: 3,
              fs: 0,
            },
            events: {
              onReady: (e: { target: YTPlayer }) => {
                e.target.setVolume?.(Math.round(volumeRef.current * 100));
                e.target.playVideo?.();
              },
              onStateChange: (e: { data: number }) => {
                if (e.data === 1) {
                  setPlaying(true);
                  setLoading(false);
                } else if (e.data === 2) {
                  setPlaying(false);
                  setLoading(false);
                } else if (e.data === 3) {
                  setLoading(true);
                } else if (e.data === 0) {
                  setPlaying(false);
                  setTime(0);
                }
              },
              onError: () => {
                setError(true);
                setPlaying(false);
                setLoading(false);
              },
            },
          });
        } else {
          ytRef.current.setVolume?.(Math.round(volumeRef.current * 100));
          ytRef.current.loadVideoById?.(videoId);
        }
      })
      .catch(() => {
        setError(true);
        setPlaying(false);
        setLoading(false);
      });
  }, []);

  const toggle = useCallback(
    (b: Beat) => {
      const sameBeat = currentRef.current?.id === b.id;
      const source = sourceFor(b);

      if (sameBeat && !error) {
        if (engineRef.current === "youtube") {
          if (playingRef.current) ytRef.current?.pauseVideo?.();
          else ytRef.current?.playVideo?.();
          return;
        }
        const a = audioRef.current;
        if (a) {
          if (a.paused) startAudio(a);
          else a.pause();
        }
        return;
      }

      setError(false);
      setTime(0);
      setDuration(b.durationSec || 0);
      setCurrent(b);
      currentRef.current = b;

      // Stop whichever engine was active before starting the new source.
      ensureAudioStopped();
      ensureYoutubeStopped();

      if (source.kind === "youtube") {
        engineRef.current = "youtube";
        playYoutube(source.id);
      } else if (source.kind === "audio") {
        engineRef.current = "audio";
        const a = audioRef.current;
        if (a) {
          a.src = source.url;
          setLoading(true);
          startAudio(a);
        }
      } else {
        engineRef.current = null;
        setLoading(false);
        setError(true);
      }
    },
    [error, ensureAudioStopped, ensureYoutubeStopped, playYoutube, startAudio],
  );

  const retry = useCallback(() => {
    const b = currentRef.current;
    const source = sourceFor(b);
    if (source.kind === "youtube") {
      playYoutube(source.id);
    } else if (source.kind === "audio") {
      const a = audioRef.current;
      if (a) {
        a.src = source.url;
        a.load();
        startAudio(a);
      }
    }
  }, [playYoutube, startAudio]);

  const seek = useCallback((s: number) => {
    if (engineRef.current === "youtube") {
      ytRef.current?.seekTo?.(s, true);
    } else if (audioRef.current) {
      audioRef.current.currentTime = s;
    }
    setTime(s);
  }, []);

  const setVolume = useCallback((v: number) => {
    setVol(v);
    volumeRef.current = v;
    if (audioRef.current) audioRef.current.volume = v;
    ytRef.current?.setVolume?.(Math.round(v * 100));
  }, []);

  const isPlaying = useCallback((id: string) => current?.id === id && playing, [current, playing]);

  return (
    <PlayerCtx.Provider
      value={{
        current,
        playing,
        loading,
        error,
        time,
        duration,
        volume,
        toggle,
        seek,
        setVolume,
        retry,
        isPlaying,
      }}
    >
      {children}
      {/* Hidden YouTube host: the video is masked behind the cover art in the UI. */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          left: 0,
          bottom: 0,
          width: 1,
          height: 1,
          opacity: 0,
          overflow: "hidden",
          pointerEvents: "none",
          zIndex: -1,
        }}
      >
        <div ref={ytHostRef} />
      </div>
    </PlayerCtx.Provider>
  );
}

export function usePlayer() {
  const c = useContext(PlayerCtx);
  if (!c) throw new Error("usePlayer outside provider");
  return c;
}
