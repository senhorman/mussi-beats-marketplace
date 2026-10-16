import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  Play,
  Pause,
  Share2,
  ArrowLeft,
  ShoppingBag,
  Zap,
  ShieldCheck,
  FileAudio,
  FileArchive,
  Sparkles,
} from "lucide-react";
import { useCatalog, priceFor, licensesFor } from "../../lib/catalog";
import { usePlayer } from "../../lib/player";
import { useCart } from "../../lib/cart";
import { useI18n } from "../../lib/i18n";
import { formatDuration, formatUSD } from "../../lib/money";
import { CoverArt } from "../../components/CoverArt";
import type { License } from "../../lib/types";
import { toast } from "sonner";

export const Route = createFileRoute("/beat/$slug")({
  component: BeatDetailPage,
});

function BeatDetailPage() {
  const { slug } = Route.useParams();
  const { data: catalog, isLoading } = useCatalog();
  const { current, playing, toggle } = usePlayer();
  const { add, has } = useCart();
  const { t, tl, lang } = useI18n();
  const navigate = useNavigate();

  const beats = catalog?.beats ?? [];
  const licenses = catalog?.licenses ?? [];
  const beat = beats.find((b) => b.slug === slug);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
      </div>
    );
  }

  if (!beat) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-display font-black text-2xl text-foreground">
          {t("beat.notFound")}
        </h1>
        <p className="text-sm text-muted-foreground">{t("beat.notFoundBody")}</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold shadow-md hover:bg-primary/90"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t("beat.back")}</span>
        </Link>
      </div>
    );
  }

  const isCurrentPlaying = current?.id === beat.id && playing;
  const availableLicenses = licensesFor(beat, licenses);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${beat.title} - Prod. by Mussy`,
          text: `Listen and license "${beat.title}" on Mussy beat store`,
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

  const handleAddToCart = (lic: License) => {
    const success = add({ beatId: beat.id, licenseId: lic.id });
    if (success) {
      toast.success(t("beat.added"), {
        description: `${beat.title} • ${tl(lic.name)}`,
      });
    } else {
      toast.info(t("beat.already"));
    }
  };

  const handleBuyNow = (lic: License) => {
    add({ beatId: beat.id, licenseId: lic.id });
    navigate({ to: "/checkout" });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{t("beat.back")}</span>
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-5 lg:col-span-4 relative group">
          <CoverArt
            title={beat.title}
            hue={beat.coverHue}
            coverUrl={beat.coverUrl}
            size="xl"
            className="w-full aspect-square rounded-2xl shadow-2xl"
          />
          <button
            type="button"
            onClick={() => toggle(beat)}
            className={`absolute inset-0 rounded-2xl flex items-center justify-center transition-all ${
              isCurrentPlaying
                ? "bg-black/40 opacity-100"
                : "bg-black/30 opacity-80 group-hover:opacity-100"
            }`}
            aria-label={isCurrentPlaying ? t("beat.pause", { title: beat.title }) : t("beat.play", { title: beat.title })}
          >
            <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-xl hover:scale-105 active:scale-95 transition-transform">
              {isCurrentPlaying ? (
                <Pause className="w-7 h-7 fill-current" />
              ) : (
                <Play className="w-7 h-7 fill-current ml-1" />
              )}
            </div>
          </button>
        </div>

        <div className="md:col-span-7 lg:col-span-8 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              {beat.featured && (
                <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider border border-primary/30 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  {t("catalog.featured")}
                </span>
              )}
              <span className="text-xs text-muted-foreground font-mono">
                {new Date(beat.releasedAt).toLocaleDateString(lang === "pt" ? "pt-BR" : "en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>

            <h1 className="font-display font-black text-3xl sm:text-4xl md:text-5xl text-foreground tracking-tight">
              {beat.title}
            </h1>

            <p className="text-sm font-medium text-muted-foreground">
              {lang === "pt" ? "Produzido e mixado por" : "Produced and mixed by"}{" "}
              <span className="text-foreground font-bold">Mussy</span>
            </p>
          </div>

          <p className="text-sm sm:text-base text-foreground/80 leading-relaxed max-w-2xl">
            {tl(beat.description)}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="p-3 rounded-xl bg-surface/50 border border-border/80">
              <span className="block text-[10px] font-mono uppercase text-muted-foreground">
                {t("beat.bpm")}
              </span>
              <span className="font-display font-bold text-lg text-primary">{beat.bpm}</span>
            </div>

            <div className="p-3 rounded-xl bg-surface/50 border border-border/80">
              <span className="block text-[10px] font-mono uppercase text-muted-foreground">
                {t("beat.key")}
              </span>
              <span className="font-display font-bold text-lg text-foreground">
                {beat.musicalKey || "—"}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-surface/50 border border-border/80">
              <span className="block text-[10px] font-mono uppercase text-muted-foreground">
                {t("beat.genre")}
              </span>
              <span className="font-display font-bold text-lg text-foreground truncate">
                {beat.genre}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-surface/50 border border-border/80">
              <span className="block text-[10px] font-mono uppercase text-muted-foreground">
                {t("beat.duration")}
              </span>
              <span className="font-display font-bold text-lg text-foreground">
                {formatDuration(beat.durationSec)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap pt-1">
            {beat.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs font-mono px-3 py-1 rounded-full bg-surface border border-border/60 text-muted-foreground"
              >
                #{tag}
              </span>
            ))}
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-surface hover:bg-muted text-xs font-bold text-foreground border border-border/80 transition-all hover:scale-102 active:scale-98"
            >
              <Share2 className="w-3.5 h-3.5 text-primary" />
              <span>{t("beat.share")}</span>
            </button>
          </div>
        </div>
      </div>

      <section className="pt-10 border-t border-border/80 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-black text-2xl text-foreground">
              {t("lic.title")}
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {t("lic.sub")}
            </p>
          </div>
          <Link
            to="/licencas"
            className="text-xs font-semibold text-primary hover:underline self-start sm:self-auto"
          >
            {t("beat.terms")} →
          </Link>
        </div>

        {availableLicenses.length === 0 ? (
          <p className="text-sm text-muted-foreground py-8 text-center">
            {t("beat.noLicenses")}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableLicenses.map((lic) => {
              const price = priceFor(beat, lic);
              const inCart = has({ beatId: beat.id, licenseId: lic.id });

              return (
                <div
                  key={lic.id}
                  className={`p-6 rounded-2xl border flex flex-col justify-between gap-6 transition-all ${
                    inCart
                      ? "border-primary/50 bg-primary/5"
                      : "border-border/80 bg-surface/40 hover:border-border hover:bg-surface/70"
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display font-black text-xl text-foreground">
                          {tl(lic.name)}
                        </h3>
                        {lic.exclusive && (
                          <span className="inline-block mt-1 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">
                            {t("lic.exclusive")}
                          </span>
                        )}
                      </div>
                      <div className="text-right">
                        <span className="font-display font-black text-2xl text-primary">
                          {formatUSD(price)}
                        </span>
                        <span className="block text-[10px] text-muted-foreground uppercase font-mono">
                          USD
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {tl(lic.summary)}
                    </p>

                    <div className="space-y-1.5 pt-2 border-t border-border/40">
                      <span className="block text-[10px] font-mono uppercase text-muted-foreground">
                        {t("lic.files")}
                      </span>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {lic.fileKinds.map((k) => (
                          <span
                            key={k}
                            className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-black/40 text-foreground/90 border border-white/5 uppercase"
                          >
                            {k === "stems" ? (
                              <FileArchive className="w-3 h-3 text-primary" />
                            ) : (
                              <FileAudio className="w-3 h-3 text-primary" />
                            )}
                            {k}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="text-xs text-muted-foreground space-y-1 pt-2">
                      <p className="flex items-start gap-1.5">
                        <span className="text-primary font-bold">•</span>
                        <span>{tl(lic.rights)}</span>
                      </p>
                      <p className="flex items-start gap-1.5">
                        <span className="text-primary font-bold">•</span>
                        <span>{tl(lic.streams)}</span>
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 pt-4 border-t border-border/40">
                    <button
                      type="button"
                      onClick={() => handleAddToCart(lic)}
                      className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                        inCart
                          ? "bg-primary/20 text-primary border border-primary/40 cursor-default"
                          : "bg-surface hover:bg-muted text-foreground border border-border"
                      }`}
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>{inCart ? t("beat.inCart") : t("beat.add")}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleBuyNow(lic)}
                      className="w-full py-2.5 rounded-xl text-xs font-bold bg-primary text-primary-foreground hover:scale-102 active:scale-98 transition-all shadow-md flex items-center justify-center gap-1.5"
                    >
                      <Zap className="w-3.5 h-3.5 fill-current" />
                      <span>{t("beat.buyNow")}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
