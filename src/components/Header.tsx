import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X, Disc3, Shield, Info, Volume2 } from "lucide-react";
import { useI18n } from "../lib/i18n";

export function Header() {
  const { lang, setLang, t } = useI18n();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/85 backdrop-blur-md transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        {/* Left: mobile menu toggle (mobile) / navigation (desktop) */}
        <div className="flex items-center justify-start">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden flex items-center justify-center w-10 h-10 rounded-full border border-border/80 bg-surface/60 text-muted-foreground hover:text-foreground"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            <Link
              to="/"
              className="px-3.5 py-1.5 rounded-full text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
              activeProps={{ className: "text-foreground bg-white/10" }}
            >
              {t("nav.catalog")}
            </Link>
            <Link
              to="/licencas"
              className="px-3.5 py-1.5 rounded-full text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
              activeProps={{ className: "text-foreground bg-white/10" }}
            >
              {t("nav.licenses")}
            </Link>
            <Link
              to="/sobre"
              className="px-3.5 py-1.5 rounded-full text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
              activeProps={{ className: "text-foreground bg-white/10" }}
            >
              {t("nav.about")}
            </Link>
          </nav>
        </div>

        {/* Center: brand / wordmark */}
        <Link
          to="/"
          className="justify-self-center group flex items-center gap-2.5 text-foreground hover:opacity-90 transition-opacity"
        >
          <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center text-primary group-hover:scale-105 transition-transform">
            <Disc3 className="w-4 h-4 animate-spin-slow text-primary" />
          </div>
          <span className="font-brand text-xl tracking-tight text-foreground flex items-center gap-1">
            MUSSY
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary" />
          </span>
        </Link>

        {/* Right: language switcher */}
        <div className="flex items-center justify-end">
          <div className="flex items-center rounded-full bg-surface/80 border border-border/80 p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`px-2.5 py-1 rounded-full transition-all ${
                lang === "en"
                  ? "bg-primary text-primary-foreground font-bold shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              title="English"
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang("pt")}
              className={`px-2.5 py-1 rounded-full transition-all ${
                lang === "pt"
                  ? "bg-primary text-primary-foreground font-bold shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              title="Português do Brasil"
            >
              PT
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-border bg-background/95 backdrop-blur-xl px-4 py-4 space-y-2 animate-in slide-in-from-top-2">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-foreground hover:bg-white/5"
          >
            <Volume2 className="w-4 h-4 text-primary" />
            {t("nav.catalog")}
          </Link>
          <Link
            to="/licencas"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-foreground hover:bg-white/5"
          >
            <Shield className="w-4 h-4 text-primary" />
            {t("nav.licenses")}
          </Link>
          <Link
            to="/sobre"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-foreground hover:bg-white/5"
          >
            <Info className="w-4 h-4 text-primary" />
            {t("nav.about")}
          </Link>
        </div>
      )}
    </header>
  );
}
