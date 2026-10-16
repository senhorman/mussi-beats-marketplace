import { createFileRoute, Link } from "@tanstack/react-router";
import { Share2, ArrowLeft, Zap, ExternalLink } from "lucide-react";
import { useCatalog, priceFor, licensesFor } from "../../lib/catalog";
import { usePlayer } from "../../lib/player";
import { useI18n } from "../../lib/i18n";
import { formatUSD } from "../../lib/money";
import { BeatHeader } from "../../components/BeatHeader";
import { toast } from "sonner";

export const Route = createFileRoute("/beat/$slug")({
  component: BeatDetailPage,
});

function BeatDetailPage() {
  const { slug } = Route.useParams();
  const { data: catalog, isLoading } = useCatalog();
  const { current, playing, toggle } = usePlayer();
  const { t, tl, lang } = useI18n();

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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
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
            <span>
              {new Date(beat.releasedAt).toLocaleDateString(lang === "pt" ? "pt-BR" : "en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>
        }
        actions={
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {beat.payhipUrl ? (
              <a
                href={beat.payhipUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:scale-102 active:scale-98 transition-all"
              >
                <Zap className="w-4 h-4 fill-current" />
                <span>
                  {lang === "pt" ? "Comprar via Payhip" : "Buy on Payhip"}
                  {beat.priceCents ? ` · ${formatUSD(beat.priceCents)}` : ""}
                </span>
              </a>
            ) : (
              <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-warning/10 border border-warning/30 text-[11px] text-muted-foreground">
                <ExternalLink className="w-3.5 h-3.5 text-warning" />
                {lang === "pt" ? "Compra ainda não ativada" : "Purchase not enabled yet"}
              </span>
            )}

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border/80 hover:bg-surface text-sm font-semibold text-foreground transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>{t("beat.share")}</span>
            </button>

            <Link
              to="/p/$slug"
              params={{ slug: beat.slug }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-transparent hover:bg-surface text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span>{lang === "pt" ? "Página de divulgação" : "Promo page"}</span>
            </Link>
          </div>
        }
      />

      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-border/60 pb-4">
          <div>
            <h2 className="font-display font-black text-2xl text-foreground">{t("lic.title")}</h2>
            <p className="text-xs sm:text-sm text-muted-foreground">{t("lic.sub")}</p>
          </div>
          <Link
            to="/licencas"
            className="text-xs font-semibold text-primary hover:underline self-start sm:self-auto"
          >
            {t("beat.terms")} →
          </Link>
        </div>

        {availableLicenses.length === 0 ? (
          <p className="text-sm text-muted-foreground py-8 text-center">{t("beat.noLicenses")}</p>
        ) : (
          <div className="divide-y divide-border/60">
            {availableLicenses.map((lic) => {
              const price = priceFor(beat, lic);

              return (
                <div
                  key={lic.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-5"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display font-bold text-lg text-foreground">
                        {tl(lic.name)}
                      </h3>
                      {lic.exclusive && (
                        <span className="text-[10px] uppercase font-bold tracking-wider text-amber-400">
                          {t("lic.exclusive")}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed max-w-xl">
                      {tl(lic.summary)}
                    </p>
                    <p className="text-xs text-muted-foreground/80">
                      {tl(lic.rights)} · {tl(lic.streams)}
                    </p>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <span className="font-display font-black text-2xl text-foreground">
                      {formatUSD(price)}
                    </span>
                    <span className="block text-[10px] uppercase font-mono text-muted-foreground">
                      USD
                    </span>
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
