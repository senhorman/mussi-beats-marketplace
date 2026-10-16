import { createFileRoute, Link } from "@tanstack/react-router";
import { Share2, ArrowLeft, ExternalLink } from "lucide-react";
import { useCatalog } from "../../lib/catalog";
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
  const { t, lang } = useI18n();

  const beats = catalog?.beats ?? [];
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
                className="inline-flex items-center px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 active:scale-98 transition-colors"
              >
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

      <section className="border-t border-border/60 pt-10 sm:pt-14">
        <div className="grid gap-6 sm:gap-10 sm:grid-cols-[auto_1fr] sm:items-center">
          <img
            src="/eu2.jpg"
            alt="Naamã Gabriel"
            loading="lazy"
            className="w-32 h-32 sm:w-44 sm:h-44 rounded-2xl object-cover object-center border border-border"
          />
          <div className="space-y-3">
            <h2 className="font-display font-black text-2xl sm:text-3xl text-foreground">
              Do you know who produced it?
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-2xl">
              My name is Naamã Gabriel, a Brazilian music producer born and raised in São Paulo.
              I&rsquo;ve been making music since I was 12 years old, and at 20 I&rsquo;m now
              pursuing it as a career.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
