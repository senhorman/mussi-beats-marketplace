import { Link } from "@tanstack/react-router";
import { ShieldCheck, Zap, X, ExternalLink, Camera } from "lucide-react";
import type { Beat } from "../lib/types";
import { useI18n } from "../lib/i18n";
import { formatUSD } from "../lib/money";
import { CoverArt } from "./CoverArt";

const EXCLUSIVE_URL = "https://www.instagram.com/mussy.wav/";

interface LicenseModalProps {
  beat: Beat | null;
  open: boolean;
  onClose: () => void;
}

export function LicenseModal({ beat, open, onClose }: LicenseModalProps) {
  const { t, lang } = useI18n();

  if (!open || !beat) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-2xl bg-card border border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95"
        role="dialog"
        aria-modal="true"
        aria-labelledby="license-modal-title"
      >
        <div className="p-5 border-b border-border/80 flex items-center justify-between gap-4 bg-surface/50">
          <div className="flex items-center gap-3 min-w-0">
            <CoverArt title={beat.title} hue={beat.coverHue} coverUrl={beat.coverUrl} size="sm" />
            <div className="min-w-0">
              <h2
                id="license-modal-title"
                className="font-display font-bold text-lg text-foreground truncate"
              >
                {beat.title}
              </h2>
              <p className="text-xs text-muted-foreground flex items-center gap-2">
                <span>Prod. by Mussy</span>
                <span>•</span>
                <span>{beat.bpm} BPM</span>
                {beat.musicalKey && <span>• {beat.musicalKey}</span>}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-surface hover:bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <div className="text-xs text-muted-foreground bg-primary/5 border border-primary/20 rounded-lg p-3 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {lang === "pt"
                ? "Licenças oficiais sem royalties adicionais. O pagamento e a entrega dos arquivos são feitos pela Payhip."
                : "Official royalty-free licenses directly from the producer. Payment and file delivery are handled by Payhip."}
            </p>
          </div>

          {beat.payhipUrl ? (
            <a
              href={beat.payhipUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 p-4 rounded-xl border border-primary/50 bg-primary/10 hover:bg-primary/15 transition-colors"
            >
              <div>
                <span className="block font-display font-bold text-foreground">
                  {lang === "pt" ? "Comprar via Payhip" : "Buy on Payhip"}
                </span>
                <span className="text-xs text-muted-foreground">
                  {lang === "pt"
                    ? "Pagamento e entrega seguros pela Payhip"
                    : "Secure payment and delivery via Payhip"}
                </span>
              </div>
              <span className="flex items-center gap-2">
                {beat.priceCents ? (
                  <span className="font-display font-black text-xl text-primary">
                    {formatUSD(beat.priceCents)}
                  </span>
                ) : null}
                <span className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-primary text-primary-foreground flex items-center gap-1">
                  <Zap className="w-3 h-3 fill-current" />
                  {lang === "pt" ? "Comprar" : "Buy"}
                </span>
              </span>
            </a>
          ) : (
            <div className="p-4 rounded-xl border border-warning/30 bg-warning/5 text-xs text-muted-foreground flex items-start gap-2.5">
              <ExternalLink className="w-4 h-4 text-warning shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                {lang === "pt"
                  ? "A compra deste beat ainda não foi ativada. O produtor precisa adicionar o link do Payhip nos detalhes do beat."
                  : "Purchase for this beat isn't enabled yet. The producer needs to add the Payhip link in the beat details."}
              </p>
            </div>
          )}

          <a
            href={EXCLUSIVE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full p-4 rounded-xl bg-foreground text-background hover:opacity-90 transition-opacity font-display font-bold"
          >
            <Camera className="w-4 h-4" />
            <span>{lang === "pt" ? "Comprar Exclusivo" : "Buy Exclusive"}</span>
          </a>
        </div>

        <div className="p-4 border-t border-border/80 bg-surface/30 flex items-center justify-between text-xs text-muted-foreground">
          <Link
            to="/licencas"
            onClick={onClose}
            className="hover:text-primary underline transition-colors"
          >
            {t("beat.terms")}
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-surface hover:bg-muted text-foreground border border-border"
          >
            {lang === "pt" ? "Fechar" : "Close"}
          </button>
        </div>
      </div>
    </div>
  );
}
