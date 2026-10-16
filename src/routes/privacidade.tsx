import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, Lock } from "lucide-react";
import { useCatalog } from "../lib/catalog";
import { useI18n } from "../lib/i18n";

export const Route = createFileRoute("/privacidade")({
  component: PrivacyPage,
});

function PrivacyPage() {
  const { data: catalog, isLoading } = useCatalog();
  const { t, tl, lang } = useI18n();

  const settings = catalog?.settings;

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-sm text-muted-foreground">
        {t("common.loading")}
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-8">
      <div className="space-y-2">
        <h1 className="font-display font-black text-3xl sm:text-4xl text-foreground">
          {t("legal.privacy")}
        </h1>
        <p className="text-xs text-muted-foreground">
          {lang === "pt" ? "Proteção e transparência de dados" : "Data protection & privacy policy"}
        </p>
      </div>

      <div className="p-4 rounded-xl bg-warning/10 border border-warning/20 flex items-start gap-3 text-xs text-muted-foreground">
        <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          {lang === "pt"
            ? "AVISO: Este texto é uma minuta padrão de exemplo. O proprietário da loja deve revisar e ajustar com aconselhamento jurídico adequado antes do lançamento definitivo."
            : "NOTICE: This draft is an example template. The store owner must review and adapt it with proper legal counsel before final public launch."}
        </p>
      </div>

      <div className="prose prose-invert max-w-none text-sm text-foreground/80 space-y-4 whitespace-pre-line leading-relaxed p-6 rounded-2xl bg-surface/30 border border-border/60">
        {tl(settings?.privacy)}
      </div>
    </div>
  );
}
