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

  return (
    <aside
      aria-label="Audio player"
      className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-xl border-t border-border shadow-[0_-10px_30px_rgba(0,0,0,0.5)] transition-all animate-in slide-in-from-bottom-4"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-20 sm:h-22 flex items-center justify-between gap-3 sm:gap-6">
        {/* Left: Beat info & Cover */}
        <div className="flex items-center gap-3 min-w-0 max-w-[200px] sm:max-w-[260px] md:max-w-[320px]">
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
            <div className="flex items-center gap-2 text-xs text-muted-foreground truncate">
              <span>Prod. by Mussy</span>
              <span>•</span>
              <span className="font-mono text-[11px] text-primary/90">{current.bpm} BPM</span>
              {current.musicalKey && (
                <>
                  <span>•</span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {current.musicalKey}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Center: Controls & Timeline */}
        <div className="flex-1 max-w-xl flex flex-col items-center justify-center gap-1.5 px-2">
          {/* Play/Pause Button */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => toggle(current)}
              disabled={loading}
              className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-transform disabled:opacity-70 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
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
          </div>

          {/* Scrubber timeline */}
          <div className="w-full flex items-center gap-2 text-[11px] font-mono text-muted-foreground">
            <span className="w-9 text-right tabular-nums">{formatDuration(time)}</span>
            <div className="flex-1 relative flex items-center group py-1">
              <input
                type="range"
                min={0}
                max={duration || current.durationSec || 30}
                step={0.1}
                value={time}
                onChange={(e) => seek(Number(e.target.value))}
                aria-label={t("player.seek")}
                className="w-full h-1.5 bg-muted rounded-lg appearance-none cursor-pointer accent-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <span className="w-9 text-left tabular-nums">
              {formatDuration(duration || current.durationSec || 30)}
            </span>
          </div>

          {/* Discreet Audio Error message */}
          {error && (
            <div className="flex items-center gap-1 text-[11px] text-destructive animate-in fade-in">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{t("player.error")}</span>
              <button
                type="button"
                onClick={retry}
                className="underline hover:text-foreground inline-flex items-center gap-0.5 ml-1 font-semibold"
              >
                <RefreshCw className="w-2.5 h-2.5" />
                {t("player.retry")}
              </button>
            </div>
          )}
        </div>

        {/* Right: Volume & Beat Details link */}
        <div className="hidden md:flex items-center gap-3 w-48 justify-end">
          <div className="flex items-center gap-2 w-32">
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
            className="text-xs font-semibold px-2.5 py-1.5 rounded-md bg-surface hover:bg-muted text-foreground border border-border/60 transition-colors shrink-0"
          >
            {t("player.open")}
          </Link>
        </div>
      </div>
    </aside>
  );
}
