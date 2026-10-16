import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Share2, ArrowLeft, Zap, ExternalLink, Check, Copy, Link2, RefreshCw } from "lucide-react";
import { useCatalog, startingPrice } from "../../lib/catalog";
import { usePlayer } from "../../lib/player";
import { useI18n } from "../../lib/i18n";
import { formatUSD } from "../../lib/money";
import { BeatHeader } from "../../components/BeatHeader";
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
  const { t, lang } = useI18n();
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

      {isAdmin && !beat.demo && (
        <div className="p-5 rounded-2xl bg-surface/40 border border-border/80 space-y-4 max-w-2xl">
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
