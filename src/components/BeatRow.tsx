import { Link } from "@tanstack/react-router";
import { Play, Pause, Share2, ShoppingBag } from "lucide-react";
import type { Beat, License } from "../lib/types";
import { usePlayer } from "../lib/player";
import { useI18n } from "../lib/i18n";
import { formatDuration, formatUSD } from "../lib/money";
import { priceFor, licensesFor } from "../lib/catalog";
import { CoverArt } from "./CoverArt";
import { toast } from "sonner";

interface BeatRowProps {
  beat: Beat;
  licenses: License[];
  onOpenLicenses: (beat: Beat) => void;
}

export function BeatRow({ beat, licenses, onOpenLicenses }: BeatRowProps) {
  const { current, playing, toggle } = usePlayer();
  const { t } = useI18n();

  const isCurrentPlaying = current?.id === beat.id && playing;
  const availableLicenses = licensesFor(beat, licenses);
  const minPrice = availableLicenses.reduce((min, l) => Math.min(min, priceFor(beat, l)), Infinity);

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = `${window.location.origin}/beat/${beat.slug}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${beat.title} - Prod. by Mussy`,
          text: `Check out "${beat.title}" on Mussy beat store`,
          url,
        });
        return;
      } catch (err) {
        // User cancelled
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success(t("beat.copied"));
    } catch {
      toast.error(t("beat.copyFail"));
    }
  };

  return (
    <div
      className={`group relative flex items-center justify-between p-3 sm:p-4 rounded-xl border transition-all ${
        isCurrentPlaying
          ? "border-primary/50 bg-primary/5 shadow-sm"
          : "border-border/60 bg-surface/30 hover:border-border hover:bg-surface/70"
      }`}
    >
      <div className="flex items-center gap-3.5 min-w-0 flex-1">
        <div className="relative shrink-0 group/cover">
          <CoverArt
            title={beat.title}
            hue={beat.coverHue}
            coverUrl={beat.coverUrl}
            size="md"
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg"
          />
          <button
            type="button"
            onClick={() => toggle(beat)}
            className={`absolute inset-0 rounded-lg flex items-center justify-center transition-all ${
              isCurrentPlaying
                ? "bg-primary text-primary-foreground opacity-100"
                : "bg-black/50 text-white opacity-0 group-hover/cover:opacity-100 hover:scale-105 active:scale-95"
            }`}
            aria-label={
              isCurrentPlaying
                ? t("beat.pause", { title: beat.title })
                : t("beat.play", { title: beat.title })
            }
          >
            {isCurrentPlaying ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-current ml-0.5" />
            )}
          </button>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Link
              to="/beat/$slug"
              params={{ slug: beat.slug }}
              className="font-display font-bold text-sm sm:text-base text-foreground truncate hover:text-primary transition-colors"
            >
              {beat.title}
            </Link>
            {beat.featured && (
              <span className="shrink-0 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/30">
                {t("catalog.featured")}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 pt-1 flex-wrap text-xs text-muted-foreground">
            <span className="font-mono text-primary/90 font-medium">{beat.bpm} BPM</span>
            {beat.musicalKey && (
              <>
                <span>•</span>
                <span className="font-mono text-muted-foreground">{beat.musicalKey}</span>
              </>
            )}
            <span>•</span>
            <span className="text-foreground/80">{beat.genre}</span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline text-muted-foreground/80">{beat.vibe}</span>
          </div>
        </div>
      </div>

      <div className="hidden lg:flex items-center gap-1.5 px-4 max-w-xs overflow-hidden">
        {beat.tags.slice(0, 3).map((tag) => (
          <span
            key={tag}
            className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-surface border border-white/5 text-muted-foreground whitespace-nowrap"
          >
            #{tag}
          </span>
        ))}
      </div>

      <div className="flex items-center gap-3 sm:gap-4 shrink-0">
        <span className="hidden sm:inline-block font-mono text-xs text-muted-foreground tabular-nums">
          {formatDuration(beat.durationSec)}
        </span>

        <div className="text-right">
          <span className="block text-[10px] text-muted-foreground uppercase font-mono">
            {t("beat.from")}
          </span>
          <span className="font-display font-bold text-sm sm:text-base text-foreground">
            {Number.isFinite(minPrice) ? formatUSD(minPrice) : "--"}
          </span>
        </div>

        <button
          type="button"
          onClick={handleShare}
          className="w-8 h-8 rounded-lg bg-surface hover:bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors"
          title={t("beat.share")}
          aria-label={t("beat.share")}
        >
          <Share2 className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => onOpenLicenses(beat)}
          className="px-3 sm:px-4 py-2 rounded-lg text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-102 active:scale-98 transition-all shadow-sm flex items-center gap-1.5"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>{t("beat.licenses")}</span>
        </button>
      </div>
    </div>
  );
}
