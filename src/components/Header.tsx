import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X, Shield, Info, Volume2 } from "lucide-react";
import { useI18n } from "../lib/i18n";

function BrandFlip() {
  const [showLogo, setShowLogo] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (hovered) return;
    const id = window.setInterval(() => setShowLogo((v) => !v), 3800);
    return () => window.clearInterval(id);
  }, [hovered]);

  return (
    <Link
      to="/"
      aria-label="Mussy — home"
      className="justify-self-center group [perspective:900px] focus-visible:outline-none"
      onMouseEnter={() => {
        setHovered(true);
        setShowLogo(true);
      }}
      onMouseLeave={() => {
        setHovered(false);
        setShowLogo(false);
      }}
      onFocus={() => {
        setHovered(true);
        setShowLogo(true);
      }}
      onBlur={() => {
        setHovered(false);
        setShowLogo(false);
      }}
    >
      <span
        className="relative grid [transform-style:preserve-3d] transition-transform duration-700 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
        style={{ transform: showLogo ? "rotateY(180deg)" : "rotateY(0deg)" }}
      >
        {/* Front: wordmark */}
        <span className="[grid-area:1/1] flex items-center justify-center [backface-visibility:hidden]">
          <span className="font-brand font-black text-2xl sm:text-3xl tracking-tight text-foreground leading-none">
            MUSSY
          </span>
        </span>

        {/* Back: M logo */}
        <span className="[grid-area:1/1] flex items-center justify-center [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <span className="relative">
            <span className="absolute -inset-3 rounded-full bg-primary/25 blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <img
              src="/m.png"
              alt="Mussy"
              className="relative h-8 w-8 sm:h-9 sm:w-9 rounded-xl object-cover border border-border shadow-md ring-1 ring-white/10"
            />
          </span>
        </span>
      </span>
    </Link>
  );
}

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
              to="/catalog"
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

        {/* Center: brand / wordmark with flip to M logo */}
        <BrandFlip />

        {/* Right: language switcher */}
        <div className="flex items-center justify-end">
          <div className="flex items-center rounded-full bg-surface/80 border border-border/80 p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`px-2.5 py-1 rounded-full transition-all ${
                lang === "en"
                  ? "bg-primary text-primary-foreground font-bold"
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
                  ? "bg-primary text-primary-foreground font-bold"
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
            to="/catalog"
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
