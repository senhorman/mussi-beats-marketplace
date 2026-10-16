import { createFileRoute, Link } from "@tanstack/react-router";
import { Disc3, Music2, Mail, ExternalLink, Instagram, Youtube, Sparkles } from "lucide-react";
import { useCatalog } from "../lib/catalog";
import { useI18n } from "../lib/i18n";
import { PRODUCER_NAME } from "../lib/config";

export const Route = createFileRoute("/sobre")({
  component: AboutPage,
});

function AboutPage() {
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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-12">
      {/* Hero Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{lang === "pt" ? "Sobre o Produtor" : "About the Producer"}</span>
        </div>
        <h1 className="font-display font-black text-4xl sm:text-5xl text-foreground tracking-tight">
          Mussy
        </h1>
        <p className="text-base sm:text-lg text-primary font-medium">{tl(settings?.tagline)}</p>
      </div>

      {/* Main Bio Card */}
      <div className="p-8 sm:p-10 rounded-3xl bg-surface/40 border border-border/80 space-y-6 leading-relaxed text-sm sm:text-base text-foreground/90">
        <p>{tl(settings?.about)}</p>

        <div className="pt-6 border-t border-border/60 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          <div className="space-y-1">
            <span className="font-display font-black text-3xl text-primary">100%</span>
            <p className="text-xs text-muted-foreground uppercase font-mono tracking-wider">
              {lang === "pt" ? "Autoral & Exclusivo" : "Original & In-House"}
            </p>
          </div>
          <div className="space-y-1">
            <span className="font-display font-black text-3xl text-primary">Payhip</span>
            <p className="text-xs text-muted-foreground uppercase font-mono tracking-wider">
              {lang === "pt" ? "Compra & Entrega" : "Checkout & Delivery"}
            </p>
          </div>
          <div className="space-y-1">
            <span className="font-display font-black text-3xl text-primary">Zero</span>
            <p className="text-xs text-muted-foreground uppercase font-mono tracking-wider">
              {lang === "pt" ? "Cadastro Obrigatório" : "Account Required"}
            </p>
          </div>
        </div>
      </div>

      {/* Contact & Socials */}
      <div className="p-6 rounded-2xl bg-surface/30 border border-border/60 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="font-display font-bold text-base text-foreground">
            {lang === "pt"
              ? "Tem alguma dúvida ou projeto especial?"
              : "Questions or custom inquiries?"}
          </h3>
          <p className="text-xs text-muted-foreground">
            {lang === "pt"
              ? "Entre em contato para orçamentos de produções sob medida ou dúvidas sobre licenças."
              : "Reach out for custom production inquiries or licensing questions."}
          </p>
        </div>

        <Link
          to="/contato"
          className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-display font-bold text-xs hover:scale-105 active:scale-95 transition-all shadow-md shrink-0"
        >
          {t("legal.contact")}
        </Link>
      </div>
    </div>
  );
}
