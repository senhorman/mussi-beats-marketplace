import type { ReactNode } from "react";
import { Play, Pause } from "lucide-react";
import type { Beat } from "../lib/types";
import { useI18n } from "../lib/i18n";
import { formatDuration } from "../lib/money";
import { CoverArt } from "./CoverArt";

interface BeatHeaderProps {
  beat: Beat;
  isCurrentPlaying: boolean;
  onToggle: () => void;
  eyebrow?: ReactNode;
  actions?: ReactNode;
}

/** Shared, clean header used by every per-beat page. */
export function BeatHeader({
  beat,
  isCurrentPlaying,
  onToggle,
  eyebrow,
  actions,
}: BeatHeaderProps) {
  const { t, tl, lang } = useI18n();
  const description = tl(beat.description);

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-start">
      <div className="md:col-span-5 lg:col-span-4">
        <div className="relative group">
          <CoverArt
            title={beat.title}
            hue={beat.coverHue}
            coverUrl={beat.coverUrl}
            size="xl"
            className="w-full aspect-square rounded-xl"
          />
          <button
            type="button"
            onClick={onToggle}
            className={`absolute inset-0 rounded-xl flex items-center justify-center transition-colors ${
              isCurrentPlaying ? "bg-black/40" : "bg-black/20 group-hover:bg-black/40"
            }`}
            aria-label={
              isCurrentPlaying
                ? t("beat.pause", { title: beat.title })
                : t("beat.play", { title: beat.title })
            }
          >
            <div className="w-14 h-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:scale-105 active:scale-95 transition-transform">
              {isCurrentPlaying ? (
                <Pause className="w-6 h-6 fill-current" />
              ) : (
                <Play className="w-6 h-6 fill-current ml-0.5" />
              )}
            </div>
          </button>
        </div>
      </div>

      <div className="md:col-span-7 lg:col-span-8 space-y-5">
        {eyebrow}

        <h1 className="font-display font-black text-3xl sm:text-4xl md:text-5xl text-foreground tracking-tight leading-[1.05]">
          {beat.title}
        </h1>

        <p className="text-sm text-muted-foreground">
          {lang === "pt" ? "Produzido e mixado por" : "Produced and mixed by"}{" "}
          <span className="text-foreground font-semibold">Mussy</span>
        </p>

        {description && (
          <p className="text-sm sm:text-base text-foreground/75 leading-relaxed max-w-2xl">
            {description}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted-foreground">
          <span className="font-mono">
            <span className="text-foreground font-semibold">{beat.bpm}</span> BPM
          </span>
          {beat.musicalKey && (
            <>
              <span className="text-border">/</span>
              <span className="font-mono text-foreground/90">{beat.musicalKey}</span>
            </>
          )}
          {beat.genre && (
            <>
              <span className="text-border">/</span>
              <span>{beat.genre}</span>
            </>
          )}
          <span className="text-border">/</span>
          <span className="font-mono">{formatDuration(beat.durationSec)}</span>
        </div>

        {beat.tags.length > 0 && (
          <p className="font-mono text-xs text-muted-foreground/70">
            {beat.tags.map((tag) => `#${tag}`).join("  ")}
          </p>
        )}

        {actions}
      </div>
    </div>
  );
}
