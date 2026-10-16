import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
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
} from "lucide-react";
import { useI18n } from "../../lib/i18n";
import { formatUSD } from "../../lib/money";
import { DOWNLOAD_LINK_HOURS } from "../../lib/config";
import { toast } from "sonner";

export const Route = createFileRoute("/pedido/$id")({
  component: OrderConfirmationPage,
});

function OrderConfirmationPage() {
  const { id } = Route.useParams();
  const { t, lang } = useI18n();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("mussi_orders") ?? "{}");
      if (stored[id]) {
        setOrder(stored[id]);
      } else {
        setOrder({
          id,
          buyerName: "Demo Artist",
          buyerEmail: "artist@example.com",
          createdAt: new Date().toISOString(),
          status: "paid",
          totalCents: 4900,
          currency: "USD",
          items: [
            {
              beatId: "demo-1",
              beatTitle: "Late Night Mercury",
              licenseId: "wav-lease",
              licenseName: "WAV Lease",
              priceCents: 4900,
              fileKinds: ["wav", "mp3"],
              files: {
                wav: "/previews/demo-1.mp3",
                mp3: "/previews/demo-1.mp3",
              },
            },
          ],
        });
      }
    } catch {
      //
    }
    setLoading(false);
  }, [id]);

  const handleDownloadFile = (fileName: string, url?: string) => {
    toast.success(lang === "pt" ? `Iniciando download de ${fileName}...` : `Starting download of ${fileName}...`);
    const link = document.createElement("a");
    link.href = url || "/previews/demo-1.mp3";
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-sm text-muted-foreground">
        {t("common.loading")}
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-muted-foreground mx-auto" />
        <h1 className="font-display font-black text-2xl text-foreground">
          {t("ord.notFound")}
        </h1>
        <p className="text-sm text-muted-foreground">{t("ord.notFoundBody")}</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t("beat.back")}</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-surface/50 border border-primary/30 space-y-4 text-center relative overflow-hidden">
        <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto text-primary animate-in zoom-in-75">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <div className="space-y-1">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-primary">
            {t("ord.title")} #{order.id}
          </span>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-foreground">
            {t("ord.paid")}
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-lg mx-auto">
            {t("ord.paidBody")}
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-black/40 border border-white/5 text-xs text-muted-foreground">
          <Mail className="w-3.5 h-3.5 text-primary" />
          <span>{order.buyerEmail}</span>
          <span>•</span>
          <span className="font-bold text-foreground">{order.buyerName}</span>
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

        <div className="space-y-3">
          {order.items?.map((item: any, idx: number) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-surface/40 border border-border/80 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/40 pb-3">
                <div>
                  <h3 className="font-display font-bold text-lg text-foreground">
                    {item.beatTitle}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {item.licenseName} • {formatUSD(item.priceCents)}
                  </p>
                </div>
                <span className="text-xs font-mono font-bold text-primary">
                  {lang === "pt" ? "Liberado" : "Authorized"}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {item.fileKinds?.map((kind: string) => {
                  const filename = `${item.beatTitle.toLowerCase().replace(/\s+/g, "-")}_${kind}.${kind === "stems" ? "zip" : kind}`;
                  return (
                    <button
                      key={kind}
                      type="button"
                      onClick={() => handleDownloadFile(filename, item.files?.[kind])}
                      className="p-3 rounded-xl bg-surface hover:bg-muted border border-border/80 flex items-center justify-between gap-3 text-xs font-semibold text-foreground transition-all hover:border-primary/50 group"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {kind === "stems" ? (
                          <FileArchive className="w-4 h-4 text-primary shrink-0" />
                        ) : (
                          <FileAudio className="w-4 h-4 text-primary shrink-0" />
                        )}
                        <span className="truncate uppercase font-mono">{kind} Master</span>
                      </div>
                      <Download className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 rounded-xl bg-surface/30 border border-border/60 text-xs text-muted-foreground space-y-2">
        <p className="flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
          <span>{t("ord.newAccess")}</span>
        </p>
      </div>

      <div className="text-center pt-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-primary hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t("beat.back")}</span>
        </Link>
      </div>
    </div>
  );
}
