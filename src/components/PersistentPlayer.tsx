import { Link } from "@tanstack/react-router";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  AlertCircle,
  RefreshCw,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { usePlayer } from "../lib/player";
import { useI18n } from "../lib/i18n";
import { formatDuration } from "../lib/money";
import { CoverArt } from "./CoverArt";

export function PersistentPlayer() {
  const {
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
  } = usePlayer();
  const { t } = useI18n();

  if (!current) return null;

  const total = duration || current.durationSec || 0;
  const progress = total > 0 ? Math.min(100, Math.max(0, (time / total) * 100)) : 0;

  return (
    <aside
      aria-label="Audio player"
      className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-xl border-t border-border shadow-[0_-10px_30px_rgba(0,0,0,0.5)] animate-in slide-in-from-bottom-4 pb-[env(safe-area-inset-bottom)]"
    >
      {/* Seek fader — full width, pinned to the very top of the player */}
      <div className="relative h-1.5">
        <div className="absolute inset-0 bg-muted/60 overflow-hidden peer-focus-visible:ring-2 peer-focus-visible:ring-inset peer-focus-visible:ring-primary">
          <div
            className="h-full bg-primary transition-[width] duration-150 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
        <input
          type="range"
          min={0}
          max={total || 30}
          step={0.1}
          value={time}
          onChange={(e) => seek(Number(e.target.value))}
          aria-label={t("player.seek")}
          className="peer absolute inset-x-0 -top-2 h-5 w-full cursor-pointer appearance-none bg-transparent opacity-0"
        />
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-3">
        {/* Left: cover art + beat info */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <Link
            to="/beat/$slug"
            params={{ slug: current.slug }}
            className="shrink-0 group relative overflow-hidden rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <CoverArt
              title={current.title}
              hue={current.coverHue}
              coverUrl={current.coverUrl}
              size="md"
              className="w-12 h-12 rounded-lg"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              <ExternalLink className="w-4 h-4 text-white" />
            </div>
          </Link>

          <div className="min-w-0 flex-1">
            <Link
              to="/beat/$slug"
              params={{ slug: current.slug }}
              className="font-display font-bold text-sm text-foreground truncate hover:text-primary transition-colors block"
              title={current.title}
            >
              {current.title}
            </Link>

            <div className="flex items-center gap-1.5 text-xs text-muted-foreground min-w-0">
              <span className="truncate">Prod. by Mussy</span>
              <span className="text-muted-foreground/40">•</span>
              <span className="font-mono text-[11px] text-primary/90 shrink-0">
                {current.bpm} BPM
              </span>
              {current.musicalKey && (
                <>
                  <span className="text-muted-foreground/40">•</span>
                  <span className="font-mono text-[11px] shrink-0">{current.musicalKey}</span>
                </>
              )}
            </div>

            {error && (
              <div className="flex items-center gap-1 text-[11px] text-destructive animate-in fade-in pt-0.5">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span className="truncate">{t("player.error")}</span>
                <button
                  type="button"
                  onClick={retry}
                  className="underline hover:text-foreground inline-flex items-center gap-0.5 font-semibold shrink-0"
                >
                  <RefreshCw className="w-2.5 h-2.5" />
                  {t("player.retry")}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: time, play/pause and (desktop) volume + open */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums whitespace-nowrap">
            <span className="text-foreground/90">{formatDuration(time)}</span>
            <span className="mx-0.5 text-muted-foreground/50">/</span>
            <span>{formatDuration(total)}</span>
          </span>

          <button
            type="button"
            onClick={() => toggle(current)}
            disabled={loading}
            className="w-11 h-11 sm:w-10 sm:h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:scale-105 active:scale-95 transition-transform disabled:opacity-70 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
            aria-label={
              playing
                ? t("beat.pause", { title: current.title })
                : t("beat.play", { title: current.title })
            }
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : playing ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-current ml-0.5" />
            )}
          </button>

          <div className="hidden md:flex items-center gap-2 w-32 pl-3 border-l border-border/60">
            <button
              type="button"
              onClick={() => setVolume(volume > 0 ? 0 : 0.8)}
              className="text-muted-foreground hover:text-foreground transition-colors"
              title={t("player.volume")}
            >
              {volume === 0 ? (
                <VolumeX className="w-4 h-4 text-muted-foreground" />
              ) : (
                <Volume2 className="w-4 h-4 text-foreground" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label={t("player.volume")}
              className="w-20 h-1 bg-muted rounded appearance-none cursor-pointer accent-primary"
            />
          </div>

          <Link
            to="/beat/$slug"
            params={{ slug: current.slug }}
            className="hidden md:inline-flex text-xs font-semibold px-2.5 py-1.5 rounded-md bg-surface hover:bg-muted text-foreground border border-border/60 transition-colors shrink-0"
          >
            {t("player.open")}
          </Link>
        </div>
      </div>
    </aside>
  );
}
