import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import type { Beat } from "../lib/types";
import { useI18n } from "../lib/i18n";
import { formatDuration } from "../lib/money";
import { CoverArt } from "./CoverArt";

interface LicenseModalProps {
  beat: Beat | null;
  open: boolean;
  onClose: () => void;
}

export function LicenseModal({ beat, open, onClose }: LicenseModalProps) {
  const { t, lang } = useI18n();

  if (!open || !beat) return null;

  const specs: { label: string; value: string }[] = [
    { label: t("beat.bpm"), value: String(beat.bpm) },
    ...(beat.musicalKey ? [{ label: t("beat.key"), value: beat.musicalKey }] : []),
    { label: t("beat.genre"), value: beat.genre },
    { label: t("beat.duration"), value: formatDuration(beat.durationSec) },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-sm bg-card border border-border rounded-2xl overflow-hidden max-h-[90vh] flex flex-col animate-in zoom-in-95"
        role="dialog"
        aria-modal="true"
        aria-labelledby="license-modal-title"
      >
        <div className="relative px-6 pt-8 pb-5 flex flex-col items-center text-center gap-3">
          <CoverArt title={beat.title} hue={beat.coverHue} coverUrl={beat.coverUrl} size="lg" />
          <div className="min-w-0">
            <h2
              id="license-modal-title"
              className="font-display font-black text-lg text-foreground leading-tight"
            >
              {beat.title}
            </h2>
            <p className="text-[11px] uppercase tracking-wider font-mono text-muted-foreground mt-1">
              Prod. by Mussy
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="absolute right-3 top-3 w-8 h-8 rounded-full hover:bg-surface text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 pb-6 space-y-5">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
            {specs.map((s) => (
              <div key={s.label}>
                <dt className="text-[10px] uppercase tracking-wider font-mono text-muted-foreground">
                  {s.label}
                </dt>
                <dd className="text-sm font-semibold text-foreground">{s.value}</dd>
              </div>
            ))}
          </dl>

          {beat.tags.length > 0 && (
            <p className="text-[11px] font-mono text-muted-foreground/80 truncate">
              {beat.tags.map((tag) => `#${tag}`).join(" ")}
            </p>
          )}
        </div>

        <div className="px-6 pb-6">
          {beat.payhipUrl ? (
            <a
              href={beat.payhipUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full text-center px-5 py-3.5 rounded-xl bg-success text-background font-display font-black uppercase tracking-wide hover:opacity-90 transition-opacity"
            >
              {lang === "pt" ? "Comprar na Payhip" : "Buy on Payhip"}
            </a>
          ) : (
            <div className="w-full text-center px-5 py-3.5 rounded-xl bg-surface border border-border text-sm text-muted-foreground">
              {lang === "pt" ? "Compra ainda não ativada" : "Purchase not enabled yet"}
            </div>
          )}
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
