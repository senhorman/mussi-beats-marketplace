import { Link } from "@tanstack/react-router";
import { Disc3, Lock, ShieldCheck } from "lucide-react";
import { useI18n } from "../lib/i18n";
import { PRODUCER_NAME } from "../lib/config";

export function Footer() {
  const { t, lang } = useI18n();

  return (
    <footer className="w-full border-t border-border bg-card/60 pt-12 pb-24 md:pb-28 text-muted-foreground text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-border/60">
          <div className="md:col-span-2 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2 text-foreground font-display font-black text-2xl tracking-tighter">
              <Disc3 className="w-5 h-5 text-primary" />
              MUSSI
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            </Link>
            <p className="max-w-md text-xs sm:text-sm text-muted-foreground leading-relaxed">
              {lang === "pt"
                ? "Loja oficial de instrumentais autorais e exclusivos do produtor musical Mussi. Licenciamento direto, audição sem fricção e entrega imediata sem necessidade de conta."
                : "Official original beat store by independent music producer Mussi. Direct licensing, rapid previewing, and instant delivery with no account required."}
            </p>
            <div className="flex items-center gap-3 text-xs text-muted-foreground pt-1">
              <span className="inline-flex items-center gap-1.5 text-foreground/80">
                <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                {lang === "pt" ? "Checkout Seguro • Cobrança em USD" : "Secure Checkout • Billed in USD"}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-foreground">
              {lang === "pt" ? "Navegação" : "Explore"}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/" className="hover:text-foreground transition-colors">
                  {t("nav.catalog")}
                </Link>
              </li>
              <li>
                <Link to="/licencas" className="hover:text-foreground transition-colors">
                  {t("nav.licenses")}
                </Link>
              </li>
              <li>
                <Link to="/sobre" className="hover:text-foreground transition-colors">
                  {t("nav.about")}
                </Link>
              </li>
              <li>
                <Link to="/carrinho" className="hover:text-foreground transition-colors">
                  {t("nav.cart")}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-foreground">
              {lang === "pt" ? "Informações Legais" : "Legal & Admin"}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/termos" className="hover:text-foreground transition-colors">
                  {t("legal.terms")}
                </Link>
              </li>
              <li>
                <Link to="/privacidade" className="hover:text-foreground transition-colors">
                  {t("legal.privacy")}
                </Link>
              </li>
              <li>
                <Link to="/contato" className="hover:text-foreground transition-colors">
                  {t("legal.contact")}
                </Link>
              </li>
              <li className="pt-2">
                <Link
                  to="/admin/login"
                  className="inline-flex items-center gap-1 text-[11px] text-muted-foreground/60 hover:text-primary transition-colors"
                  title="Owner Dashboard"
                >
                  <Lock className="w-3 h-3" />
                  <span>{lang === "pt" ? "Painel do Produtor" : "Producer Admin"}</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p>© {new Date().getFullYear()} {PRODUCER_NAME}. {t("footer.rights")}</p>
          <p className="text-muted-foreground/80">
            {lang === "pt"
              ? "Valores cobrados em USD ($). Sujeito a conversão pelo seu banco."
              : "Amounts billed in USD ($). Bank currency conversion may apply."}
          </p>
        </div>
      </div>
    </footer>
  );
}
