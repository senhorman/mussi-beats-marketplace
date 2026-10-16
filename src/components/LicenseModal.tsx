import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import type { Beat } from "../lib/types";
import { useI18n } from "../lib/i18n";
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
        className="relative w-full max-w-md bg-card border border-border rounded-2xl overflow-hidden max-h-[90vh] flex flex-col animate-in zoom-in-95"
        role="dialog"
        aria-modal="true"
        aria-labelledby="license-modal-title"
      >
        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <CoverArt title={beat.title} hue={beat.coverHue} coverUrl={beat.coverUrl} size="sm" />
            <div className="min-w-0">
              <h2
                id="license-modal-title"
                className="font-display font-bold text-base text-foreground truncate"
              >
                {beat.title}
              </h2>
              <p className="text-[11px] text-muted-foreground truncate">
                Prod. by Mussy · {beat.bpm} BPM
                {beat.musicalKey ? ` · ${beat.musicalKey}` : ""}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-surface text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors shrink-0"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 pb-6 space-y-2">
          {beat.payhipUrl ? (
            <a
              href={beat.payhipUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full text-center px-5 py-3.5 rounded-xl bg-success text-background font-display font-bold hover:opacity-90 transition-opacity"
            >
              {lang === "pt" ? "Comprar na Payhip" : "Buy on Payhip"}
            </a>
          ) : (
            <div className="w-full text-center px-5 py-3.5 rounded-xl bg-surface border border-border text-sm text-muted-foreground">
              {lang === "pt" ? "Compra ainda não ativada" : "Purchase not enabled yet"}
            </div>
          )}

          <a
            href={EXCLUSIVE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full text-center px-5 py-3 rounded-xl text-sm font-semibold text-muted-foreground hover:text-foreground hover:bg-surface transition-colors"
          >
            {lang === "pt" ? "Comprar Exclusivo" : "Buy Exclusive"}
          </a>
        </div>

        <div className="px-5 py-3 border-t border-border/60 flex items-center justify-between text-[11px] text-muted-foreground">
          <Link
            to="/licencas"
            onClick={onClose}
            className="hover:text-foreground underline underline-offset-2 transition-colors"
          >
            {t("beat.terms")}
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="hover:text-foreground transition-colors"
          >
            {lang === "pt" ? "Fechar" : "Close"}
          </button>
        </div>
      </div>
    </div>
  );
}
