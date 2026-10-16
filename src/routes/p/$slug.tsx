import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Play,
  Pause,
  Share2,
  ArrowLeft,
  Zap,
  ExternalLink,
  Check,
  Copy,
  Link2,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { useCatalog, licensesFor, startingPrice } from "../../lib/catalog";
import { usePlayer } from "../../lib/player";
import { useI18n } from "../../lib/i18n";
import { formatDuration, formatUSD } from "../../lib/money";
import { CoverArt } from "../../components/CoverArt";
import { isCurrentUserAdmin } from "../../lib/auth.functions";
import { assignShortCode } from "../../lib/beats.functions";
import { generateShortCode, productUrl, shortUrl } from "../../lib/shortlink";
import { toast } from "sonner";

export const Route = createFileRoute("/p/$slug")({
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const { data: catalog, isLoading } = useCatalog();
  const { current, playing, toggle } = usePlayer();
  const { t, tl, lang } = useI18n();
  const queryClient = useQueryClient();

  const [isAdmin, setIsAdmin] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  const beats = catalog?.beats ?? [];
  const licenses = catalog?.licenses ?? [];
  const beat = beats.find((b) => b.slug === slug);

  useEffect(() => {
    isCurrentUserAdmin()
      .then(setIsAdmin)
      .catch(() => setIsAdmin(false));
  }, []);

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
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold shadow-md hover:bg-primary/90"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t("beat.back")}</span>
        </Link>
      </div>
    );
  }

  const price = startingPrice(beat, licenses);
  const availableLicenses = licensesFor(beat, licenses);
  const isCurrentPlaying = current?.id === beat.id && playing;
  const prodUrl = productUrl(beat.slug);
  const code = beat.shortCode;
  const short = code ? shortUrl(code) : "";
  const shareUrl = short || prodUrl;

  const copy = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      toast.success(t("beat.copied"));
      setTimeout(() => setCopied((c) => (c === key ? null : c)), 1800);
    } catch {
      toast.error(t("beat.copyFail"));
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${beat.title} - Prod. by Mussy`,
          text:
            lang === "pt"
              ? `Ouça e licencie "${beat.title}" no Mussy`
              : `Listen and license "${beat.title}" on Mussy`,
          url: shareUrl,
        });
        return;
      } catch {
        /* user cancelled */
      }
    }
    await copy(shareUrl, "share");
  };

  const handleGenerateLink = async () => {
    setGenerating(true);
    try {
      const newCode = generateShortCode(beats.map((b) => b.shortCode).filter(Boolean) as string[]);
      await assignShortCode({ data: { ...beat, shortCode: newCode } });
      await queryClient.invalidateQueries({ queryKey: ["catalog"] });
      toast.success(lang === "pt" ? "Link curto criado!" : "Short link created!");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("beat.copyFail"));
    } finally {
      setGenerating(false);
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
            aria-label={
              isCurrentPlaying
                ? t("beat.pause", { title: beat.title })
                : t("beat.play", { title: beat.title })
            }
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
              <span className="text-xs text-muted-foreground font-mono">{beat.genre}</span>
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

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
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
                {t("beat.duration")}
              </span>
              <span className="font-display font-bold text-lg text-foreground">
                {formatDuration(beat.durationSec)}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-surface/50 border border-border/80">
              <span className="block text-[10px] font-mono uppercase text-muted-foreground">
                {lang === "pt" ? "Licenças" : "Licenses"}
              </span>
              <span className="font-display font-bold text-lg text-foreground">
                {availableLicenses.length}
              </span>
            </div>
          </div>

          {beat.tags.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              {beat.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs font-mono px-3 py-1 rounded-full bg-surface border border-border/60 text-muted-foreground"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center gap-4 flex-wrap pt-1">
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
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {beat.payhipUrl ? (
              <a
                href={beat.payhipUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-bold shadow-md hover:scale-102 active:scale-98 transition-all"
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
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-surface hover:bg-muted text-sm font-bold text-foreground border border-border/80 transition-all hover:scale-102 active:scale-98"
            >
              <Share2 className="w-4 h-4 text-primary" />
              <span>{t("beat.share")}</span>
            </button>

            <Link
              to="/beat/$slug"
              params={{ slug: beat.slug }}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-transparent hover:bg-surface/60 text-sm font-bold text-muted-foreground hover:text-foreground border border-transparent hover:border-border/80 transition-all"
            >
              <span>{lang === "pt" ? "Ver todas as licenças" : "See all licenses"}</span>
            </Link>
          </div>

          {isAdmin && !beat.demo && (
            <div className="p-4 rounded-2xl bg-black/40 border border-primary/20 space-y-3">
              <div className="flex items-center gap-2 text-primary font-bold text-xs">
                <Link2 className="w-4 h-4" />
                <span>{lang === "pt" ? "Divulgação" : "Promotion"}</span>
              </div>

              <LinkRow
                label={lang === "pt" ? "Link curto" : "Short link"}
                value={short}
                placeholder={lang === "pt" ? "Ainda não gerado" : "Not generated yet"}
                copied={copied === "short"}
                onCopy={() => copy(short, "short")}
                copyTitle={lang === "pt" ? "Copiar" : "Copy"}
                checkTitle={lang === "pt" ? "Copiado" : "Copied"}
              />

              <LinkRow
                label={lang === "pt" ? "Página do produto" : "Product page"}
                value={prodUrl}
                copied={copied === "prod"}
                onCopy={() => copy(prodUrl, "prod")}
                copyTitle={lang === "pt" ? "Copiar" : "Copy"}
                checkTitle={lang === "pt" ? "Copiado" : "Copied"}
              />

              <button
                type="button"
                onClick={handleGenerateLink}
                disabled={generating}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface hover:bg-muted border border-border text-[11px] font-semibold text-foreground transition-colors disabled:opacity-60"
              >
                <RefreshCw className={`w-3 h-3 ${generating ? "animate-spin" : ""}`} />
                <span>
                  {code
                    ? lang === "pt"
                      ? "Gerar novo link curto"
                      : "Generate new short link"
                    : lang === "pt"
                      ? "Gerar link curto"
                      : "Generate short link"}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function LinkRow({
  label,
  value,
  placeholder,
  copied,
  onCopy,
  copyTitle,
  checkTitle,
}: {
  label: string;
  value: string;
  placeholder?: string;
  copied: boolean;
  onCopy: () => void;
  copyTitle: string;
  checkTitle: string;
}) {
  const hasValue = Boolean(value);
  return (
    <div className="space-y-1">
      <span className="text-[10px] uppercase font-mono text-muted-foreground">{label}</span>
      <div className="flex items-center gap-2">
        <input
          readOnly
          value={hasValue ? value : (placeholder ?? "")}
          onFocus={(e) => e.target.select()}
          className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-surface border border-border text-foreground outline-none font-mono text-[11px] truncate"
        />
        <button
          type="button"
          onClick={onCopy}
          disabled={!hasValue}
          className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-surface hover:bg-muted border border-border text-[11px] font-semibold text-foreground transition-colors disabled:opacity-50"
          title={copied ? checkTitle : copyTitle}
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-primary" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
          <span>{copied ? checkTitle : copyTitle}</span>
        </button>
      </div>
    </div>
  );
}
