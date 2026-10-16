import { createFileRoute, Link } from "@tanstack/react-router";
import { Share2, ArrowLeft, Zap, ExternalLink } from "lucide-react";
import { useCatalog, startingPrice } from "../../lib/catalog";
import { usePlayer } from "../../lib/player";
import { useI18n } from "../../lib/i18n";
import { formatUSD } from "../../lib/money";
import { BeatHeader } from "../../components/BeatHeader";
import { productUrl } from "../../lib/shortlink";
import { toast } from "sonner";

export const Route = createFileRoute("/p/$slug")({
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const { data: catalog, isLoading } = useCatalog();
  const { current, playing, toggle } = usePlayer();
  const { t, lang } = useI18n();

  const beats = catalog?.beats ?? [];
  const licenses = catalog?.licenses ?? [];
  const beat = beats.find((b) => b.slug === slug);

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-20 text-center">
        <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
      </div>
    );
  }

  if (!beat) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-display font-black text-2xl text-foreground">{t("beat.notFound")}</h1>
        <p className="text-sm text-muted-foreground">{t("beat.notFoundBody")}</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/90"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t("beat.back")}</span>
        </Link>
      </div>
    );
  }

  const price = startingPrice(beat, licenses);
  const isCurrentPlaying = current?.id === beat.id && playing;

  const handleShare = async () => {
    const url = productUrl(beat.slug);
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${beat.title} - Prod. by Mussy`,
          text:
            lang === "pt"
              ? `Ouça e licencie "${beat.title}" no Mussy`
              : `Listen and license "${beat.title}" on Mussy`,
          url,
        });
        return;
      } catch {
        /* user cancelled */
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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 space-y-10">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{t("beat.back")}</span>
      </Link>

      <BeatHeader
        beat={beat}
        isCurrentPlaying={isCurrentPlaying}
        onToggle={() => toggle(beat)}
        eyebrow={
          <div className="flex items-center gap-3 text-xs font-mono text-muted-foreground">
            {beat.featured && (
              <span className="font-bold uppercase tracking-wider text-primary">
                {t("catalog.featured")}
              </span>
            )}
            <span>{beat.genre}</span>
          </div>
        }
        actions={
          <div className="space-y-4 pt-1">
            {price !== null && (
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-mono text-muted-foreground">
                  {lang === "pt" ? "Licença a partir de" : "License from"}
                </span>
                <span className="font-display font-black text-3xl text-primary">
                  {formatUSD(price)}
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              {beat.payhipUrl ? (
                <a
                  href={beat.payhipUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:scale-102 active:scale-98 transition-all"
                >
                  <Zap className="w-4 h-4 fill-current" />
                  <span>{lang === "pt" ? "Comprar via Payhip" : "Buy on Payhip"}</span>
                </a>
              ) : (
                <span className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-warning/10 border border-warning/30 text-[11px] text-muted-foreground">
                  <ExternalLink className="w-3.5 h-3.5 text-warning" />
                  {lang === "pt" ? "Compra ainda não ativada" : "Purchase not enabled yet"}
                </span>
              )}

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-border/80 hover:bg-surface text-sm font-semibold text-foreground transition-colors"
              >
                <Share2 className="w-4 h-4" />
                <span>{t("beat.share")}</span>
              </button>

              <Link
                to="/beat/$slug"
                params={{ slug: beat.slug }}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-transparent hover:bg-surface text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
              >
                <span>{lang === "pt" ? "Ver todas as licenças" : "See all licenses"}</span>
              </Link>
            </div>
          </div>
        }
      />
    </div>
  );
}
