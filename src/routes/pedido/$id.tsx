import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useCallback } from "react";
import {
  CheckCircle2,
  Download,
  Clock,
  ShieldCheck,
  FileAudio,
  FileArchive,
  ArrowLeft,
  Mail,
  AlertCircle,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { useI18n } from "../../lib/i18n";
import { useCatalog, priceFor } from "../../lib/catalog";
import { formatUSD } from "../../lib/money";
import { DOWNLOAD_LINK_HOURS } from "../../lib/config";
import { getPaypalOrder, type PayPalLine } from "../../lib/paypal";
import type { Beat, FileKind, License } from "../../lib/types";

export const Route = createFileRoute("/pedido/$id")({
  component: OrderConfirmationPage,
});

interface BuyerInfo {
  name?: string;
  email?: string;
  phone?: string;
}

type Status = "loading" | "paid" | "pending" | "error";

function OrderConfirmationPage() {
  const { id } = Route.useParams();
  const { t, tl, lang } = useI18n();
  const { data: catalog } = useCatalog();

  const [status, setStatus] = useState<Status>("loading");
  const [lines, setLines] = useState<PayPalLine[]>([]);
  const [payerEmail, setPayerEmail] = useState<string | null>(null);
  const [buyer, setBuyer] = useState<BuyerInfo | null>(null);

  const beats = catalog?.beats ?? [];
  const licenses = catalog?.licenses ?? [];

  const verify = useCallback(async () => {
    setStatus("loading");
    try {
      const order = await getPaypalOrder({ data: { orderId: id } });
      setLines(order.lines);
      setPayerEmail(order.payerEmail);
      if (order.status === "COMPLETED" || order.status === "APPROVED") {
        setStatus("paid");
      } else {
        setStatus("pending");
      }
    } catch {
      setStatus("error");
    }
  }, [id]);

  useEffect(() => {
    void verify();
    try {
      const buyers = JSON.parse(localStorage.getItem("mussi_buyers") ?? "{}") as Record<string, BuyerInfo>;
      if (buyers[id]) setBuyer(buyers[id]);
    } catch {
      /* ignore */
    }
  }, [id, verify]);

  if (status === "loading") {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 flex flex-col items-center gap-3 text-sm text-muted-foreground">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
        <span>{t("ord.verifying")}</span>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-destructive mx-auto" />
        <h1 className="font-display font-black text-2xl text-foreground">{t("ord.notFound")}</h1>
        <p className="text-sm text-muted-foreground">{t("ord.verifyFailed")}</p>
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => void verify()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold"
          >
            <RefreshCw className="w-4 h-4" />
            {t("ord.refresh")}
          </button>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-surface border border-border text-xs font-bold text-foreground"
          >
            <ArrowLeft className="w-4 h-4" />
            {t("beat.back")}
          </Link>
        </div>
      </div>
    );
  }

  if (status === "pending") {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto text-primary">
          <Clock className="w-8 h-8" />
        </div>
        <h1 className="font-display font-black text-2xl text-foreground">{t("ord.pendingTitle")}</h1>
        <p className="text-sm text-muted-foreground">{t("ord.pendingBody")}</p>
        <button
          type="button"
          onClick={() => void verify()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold"
        >
          <RefreshCw className="w-4 h-4" />
          {t("ord.refresh")}
        </button>
      </div>
    );
  }

  const buyerName = buyer?.name || "—";
  const buyerEmail = buyer?.email || payerEmail || "—";

  const items = lines
    .map((line) => {
      const beat = beats.find((b) => b.id === line.beatId);
      const lic = licenses.find((l) => l.id === line.licenseId);
      if (!beat || !lic) return null;
      const priceCents = priceFor(beat, lic);
      const kinds = lic.fileKinds;
      return { line, beat, lic, priceCents, kinds };
    })
    .filter((x): x is { line: PayPalLine; beat: Beat; lic: License; priceCents: number; kinds: FileKind[] } => x !== null);

  const totalCents = items.reduce((sum, it) => sum + it.priceCents, 0);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-surface/50 border border-primary/30 space-y-4 text-center relative overflow-hidden">
        <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto text-primary animate-in zoom-in-75">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <div className="space-y-1">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-primary">
            {t("ord.title")} #{id}
          </span>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-foreground">{t("ord.paid")}</h1>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-lg mx-auto">{t("ord.paidBody")}</p>
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-black/40 border border-white/5 text-xs text-muted-foreground">
          <Mail className="w-3.5 h-3.5 text-primary" />
          <span>{buyerEmail}</span>
          <span>•</span>
          <span className="font-bold text-foreground">{buyerName}</span>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-xl text-foreground flex items-center gap-2">
            <Download className="w-5 h-5 text-primary" />
            <span>{t("ord.downloads")}</span>
          </h2>
          <span className="text-xs text-muted-foreground font-mono flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-primary" />
            <span>{t("ord.expires", { h: DOWNLOAD_LINK_HOURS })}</span>
          </span>
        </div>

        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground py-8 text-center">{t("ord.notFoundBody")}</p>
        ) : (
          <div className="space-y-3">
            {items.map(({ line, beat, lic, priceCents, kinds }, idx) => {
              const downloads = beat.downloads ?? {};
              return (
                <div
                  key={`${line.beatId}-${line.licenseId}-${idx}`}
                  className="p-5 rounded-2xl bg-surface/40 border border-border/80 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/40 pb-3">
                    <div>
                      <h3 className="font-display font-bold text-lg text-foreground">{beat.title}</h3>
                      <p className="text-xs text-muted-foreground">
                        {tl(lic.name)} • {formatUSD(priceCents)}
                      </p>
                    </div>
                    <span className="text-xs font-mono font-bold text-primary">
                      {lang === "pt" ? "Liberado" : "Authorized"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {kinds.map((kind) => {
                      const url = downloads[kind];
                      const filename = `${beat.title.toLowerCase().replace(/\s+/g, "-")}_${kind}.${kind === "stems" ? "zip" : kind}`;
                      if (!url) {
                        return (
                          <div
                            key={kind}
                            className="p-3 rounded-xl bg-surface/50 border border-warning/30 flex items-center gap-3 text-xs text-muted-foreground"
                          >
                            <AlertCircle className="w-4 h-4 text-warning shrink-0" />
                            <div className="min-w-0">
                              <span className="block uppercase font-mono">{kind}</span>
                              <span className="text-[10px] leading-tight">{t("ord.downloadMissing")}</span>
                            </div>
                          </div>
                        );
                      }
                      return (
                        <a
                          key={kind}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          download={filename}
                          className="p-3 rounded-xl bg-surface hover:bg-muted border border-border/80 flex items-center justify-between gap-3 text-xs font-semibold text-foreground transition-all hover:border-primary/50 group"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {kind === "stems" ? (
                              <FileArchive className="w-4 h-4 text-primary shrink-0" />
                            ) : (
                              <FileAudio className="w-4 h-4 text-primary shrink-0" />
                            )}
                            <span className="truncate uppercase font-mono">{kind}</span>
                          </div>
                          <Download className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                        </a>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="p-4 rounded-xl bg-surface/30 border border-border/60 text-xs text-muted-foreground space-y-2">
        <p className="flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
          <span>{t("ord.newAccess")}</span>
        </p>
        <p className="text-right font-mono">
          {t("co.total")}: <span className="text-primary font-bold">{formatUSD(totalCents)}</span> USD
        </p>
      </div>

      <div className="text-center pt-4">
        <Link to="/" className="inline-flex items-center gap-2 text-xs font-bold text-primary hover:underline">
          <ArrowLeft className="w-4 h-4" />
          <span>{t("beat.back")}</span>
        </Link>
      </div>
    </div>
  );
}
