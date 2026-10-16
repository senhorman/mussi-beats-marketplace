import { Link, useNavigate } from "@tanstack/react-router";
import { ShoppingBag, ShieldCheck, FileAudio, FileArchive, Zap, X } from "lucide-react";
import type { Beat, License } from "../lib/types";
import { useCart } from "../lib/cart";
import { useI18n } from "../lib/i18n";
import { formatUSD } from "../lib/money";
import { priceFor, licensesFor } from "../lib/catalog";
import { CoverArt } from "./CoverArt";
import { toast } from "sonner";

interface LicenseModalProps {
  beat: Beat | null;
  licenses: License[];
  open: boolean;
  onClose: () => void;
}

export function LicenseModal({ beat, licenses, open, onClose }: LicenseModalProps) {
  const { add, has } = useCart();
  const { t, tl, lang } = useI18n();
  const navigate = useNavigate();

  if (!open || !beat) return null;

  const available = licensesFor(beat, licenses);

  const handleAddToCart = (lic: License) => {
    const success = add({ beatId: beat.id, licenseId: lic.id });
    if (success) {
      toast.success(t("beat.added"), {
        description: `${beat.title} • ${tl(lic.name)}`,
      });
    } else {
      toast.info(t("beat.already"));
    }
  };

  const handleBuyNow = (lic: License) => {
    add({ beatId: beat.id, licenseId: lic.id });
    onClose();
    navigate({ to: "/checkout" });
  };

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
              <h2 id="license-modal-title" className="font-display font-bold text-lg text-foreground truncate">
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
                ? "Licenças oficiais sem royalties adicionais. Os arquivos masters em alta definição são entregues instantaneamente após o pagamento."
                : "Official royalty-free licenses directly from the producer. High-definition master files delivered instantly after payment confirmation."}
            </p>
          </div>

          {beat.payhipUrl && (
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
                  {lang === "pt" ? "Pagamento e download seguros pelo Payhip" : "Secure payment and download on Payhip"}
                </span>
              </div>
              <span className="flex items-center gap-2">
                {beat.priceCents ? (
                  <span className="font-display font-black text-xl text-primary">{formatUSD(beat.priceCents)}</span>
                ) : null}
                <span className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-primary text-primary-foreground flex items-center gap-1">
                  <Zap className="w-3 h-3 fill-current" />
                  {lang === "pt" ? "Comprar" : "Buy"}
                </span>
              </span>
            </a>
          )}

          <div className="space-y-3">
            {available.map((lic) => {
              const price = priceFor(beat, lic);
              const inCart = has({ beatId: beat.id, licenseId: lic.id });

              return (
                <div
                  key={lic.id}
                  className={`p-4 rounded-xl border transition-all ${
                    inCart
                      ? "border-primary/50 bg-primary/5"
                      : "border-border/80 bg-surface/40 hover:border-border hover:bg-surface/80"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-display font-bold text-base text-foreground">
                          {tl(lic.name)}
                        </h3>
                        {lic.exclusive && (
                          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">
                            {t("lic.exclusive")}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{tl(lic.summary)}</p>
                      
                      <div className="flex items-center gap-1.5 pt-1.5 flex-wrap">
                        {lic.fileKinds.map((k) => (
                          <span
                            key={k}
                            className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-black/40 text-muted-foreground border border-white/5 uppercase"
                          >
                            {k === "stems" ? <FileArchive className="w-3 h-3 text-primary" /> : <FileAudio className="w-3 h-3 text-primary" />}
                            {k}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center sm:flex-col sm:items-end justify-between gap-2.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-border/40">
                      <div className="text-right">
                        <span className="font-display font-black text-xl text-primary">
                          {formatUSD(price)}
                        </span>
                        <span className="block text-[10px] text-muted-foreground uppercase font-mono">
                          USD
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAddToCart(lic)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                            inCart
                              ? "bg-primary/20 text-primary border border-primary/40 cursor-default"
                              : "bg-surface hover:bg-muted text-foreground border border-border"
                          }`}
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          {inCart ? t("beat.inCart") : t("beat.add")}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleBuyNow(lic)}
                          className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-primary text-primary-foreground hover:scale-105 active:scale-95 transition-all shadow-md flex items-center gap-1"
                        >
                          <Zap className="w-3 h-3 fill-current" />
                          {t("beat.buyNow")}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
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
