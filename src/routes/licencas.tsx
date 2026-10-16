import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ShieldCheck,
  FileAudio,
  FileArchive,
  AlertTriangle,
  ArrowRight,
  Check,
} from "lucide-react";
import { useCatalog } from "../lib/catalog";
import { useI18n } from "../lib/i18n";
import { formatUSD } from "../lib/money";

export const Route = createFileRoute("/licencas")({
  component: LicensesPage,
});

function LicensesPage() {
  const { data: catalog, isLoading } = useCatalog();
  const { t, tl, lang } = useI18n();

  const licenses = catalog?.licenses ?? [];

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-sm text-muted-foreground">
        {t("common.loading")}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-16 space-y-12">
      {/* Header */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <h1 className="font-display font-black text-4xl sm:text-5xl text-foreground tracking-tight">
          {t("lic.title")}
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">{t("lic.sub")}</p>
      </div>

      {/* Review disclaimer box */}
      <div className="p-4 rounded-2xl bg-warning/5 border border-warning/20 max-w-4xl mx-auto flex items-start gap-3 text-xs text-muted-foreground">
        <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
        <p className="leading-relaxed">{t("lic.review")}</p>
      </div>

      {/* Licenses Detailed Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {licenses.map((lic) => (
          <div
            key={lic.id}
            className="p-6 sm:p-7 rounded-3xl bg-surface/40 border border-border/80 flex flex-col justify-between gap-6 hover:border-border hover:bg-surface/60 transition-all"
          >
            <div className="space-y-5">
              {/* Title & Price */}
              <div className="flex items-start justify-between gap-3 border-b border-border/60 pb-4">
                <div>
                  <h3 className="font-display font-black text-2xl text-foreground">
                    {tl(lic.name)}
                  </h3>
                  {lic.exclusive && (
                    <span className="inline-block mt-1 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">
                      {t("lic.exclusive")}
                    </span>
                  )}
                </div>
                <div className="text-right">
                  <span className="block text-[10px] text-muted-foreground uppercase font-mono">
                    {t("lic.from")}
                  </span>
                  <span className="font-display font-black text-2xl text-primary">
                    {formatUSD(lic.priceCents)}
                  </span>
                  <span className="block text-[10px] text-muted-foreground uppercase font-mono">
                    USD
                  </span>
                </div>
              </div>

              {/* Summary */}
              <p className="text-xs text-foreground/90 font-medium leading-relaxed">
                {tl(lic.summary)}
              </p>

              {/* Files */}
              <div className="space-y-1.5">
                <span className="block text-[11px] font-mono uppercase text-muted-foreground">
                  {t("lic.files")}
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {lic.fileKinds.map((k) => (
                    <span
                      key={k}
                      className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-black/40 text-foreground border border-white/5 uppercase"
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

              {/* Detailed Breakdown */}
              <div className="space-y-3 text-xs pt-2 border-t border-border/40">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-mono uppercase text-muted-foreground block">
                    {t("lic.rights")}
                  </span>
                  <span className="text-foreground/90">{tl(lic.rights)}</span>
                </div>

                <div className="space-y-0.5">
                  <span className="text-[10px] font-mono uppercase text-muted-foreground block">
                    {t("lic.streams")}
                  </span>
                  <span className="text-foreground/90">{tl(lic.streams)}</span>
                </div>

                <div className="space-y-0.5">
                  <span className="text-[10px] font-mono uppercase text-muted-foreground block">
                    {t("lic.credit")}
                  </span>
                  <span className="text-foreground/90">{tl(lic.credit)}</span>
                </div>

                <div className="space-y-0.5">
                  <span className="text-[10px] font-mono uppercase text-muted-foreground block">
                    {t("lic.monetization")}
                  </span>
                  <span className="text-foreground/90">{tl(lic.monetization)}</span>
                </div>

                <div className="space-y-0.5">
                  <span className="text-[10px] font-mono uppercase text-muted-foreground block">
                    {t("lic.restrictions")}
                  </span>
                  <span className="text-foreground/90">{tl(lic.restrictions)}</span>
                </div>
              </div>
            </div>

            {/* Action */}
            <div className="pt-4 border-t border-border/40">
              <Link
                to="/"
                className="w-full py-2.5 rounded-xl text-xs font-bold bg-primary text-primary-foreground hover:scale-102 active:scale-98 transition-all shadow-md flex items-center justify-center gap-2"
              >
                <span>
                  {lang === "pt" ? "Ver beats com esta licença" : "Browse beats for this license"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
