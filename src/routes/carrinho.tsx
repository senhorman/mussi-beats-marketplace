import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Trash2, ArrowRight, ArrowLeft, ShoppingBag, ShieldCheck, FileAudio, FileArchive } from "lucide-react";
import { useCart } from "../lib/cart";
import { useCatalog, priceFor } from "../lib/catalog";
import { useI18n } from "../lib/i18n";
import { formatUSD } from "../lib/money";
import { CoverArt } from "../components/CoverArt";

export const Route = createFileRoute("/carrinho")({
  component: CartPage,
});

function CartPage() {
  const { items, remove, clear } = useCart();
  const { data: catalog, isLoading } = useCatalog();
  const { t, tl, lang } = useI18n();
  const navigate = useNavigate();

  const beats = catalog?.beats ?? [];
  const licenses = catalog?.licenses ?? [];

  const cartEntries = items.map((item) => {
    const beat = beats.find((b) => b.id === item.beatId);
    const lic = licenses.find((l) => l.id === item.licenseId);
    const price = beat && lic ? priceFor(beat, lic) : 0;
    return { item, beat, lic, price };
  });

  const subtotal = cartEntries.reduce((sum, e) => sum + e.price, 0);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-sm text-muted-foreground">
        {t("common.loading")}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-surface/80 border border-border flex items-center justify-center mx-auto text-muted-foreground">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h1 className="font-display font-black text-2xl text-foreground">
            {t("cart.empty")}
          </h1>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto">
            {t("cart.emptyBody")}
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t("cart.continue")}</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="flex items-center justify-between pb-4 border-b border-border/80">
        <div>
          <h1 className="font-display font-black text-3xl text-foreground tracking-tight">
            {t("cart.title")}
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            {t("cart.note")}
          </p>
        </div>
        <button
          type="button"
          onClick={clear}
          className="text-xs text-muted-foreground hover:text-destructive transition-colors"
        >
          {lang === "pt" ? "Esvaziar carrinho" : "Clear cart"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-3">
          {cartEntries.map(({ item, beat, lic, price }) => {
            if (!beat || !lic) {
              return (
                <div
                  key={`${item.beatId}-${item.licenseId}`}
                  className="p-4 rounded-xl border border-destructive/30 bg-destructive/5 flex items-center justify-between gap-4 text-xs text-muted-foreground"
                >
                  <span>{t("cart.unavailable")}</span>
                  <button
                    type="button"
                    onClick={() => remove(item)}
                    className="text-destructive font-bold hover:underline"
                  >
                    {t("cart.remove")}
                  </button>
                </div>
              );
            }

            return (
              <div
                key={`${beat.id}-${lic.id}`}
                className="p-4 sm:p-5 rounded-2xl border border-border/80 bg-surface/40 hover:bg-surface/60 transition-colors flex items-start sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <CoverArt
                    title={beat.title}
                    hue={beat.coverHue}
                    coverUrl={beat.coverUrl}
                    size="md"
                    className="w-14 h-14 rounded-xl shrink-0"
                  />
                  <div className="min-w-0 space-y-1">
                    <Link
                      to="/beat/$slug"
                      params={{ slug: beat.slug }}
                      className="font-display font-bold text-base text-foreground truncate block hover:text-primary transition-colors"
                    >
                      {beat.title}
                    </Link>
                    <p className="text-xs text-muted-foreground flex items-center gap-2">
                      <span className="text-foreground font-semibold">{tl(lic.name)}</span>
                      <span>•</span>
                      <span>{beat.bpm} BPM</span>
                    </p>
                    <div className="flex items-center gap-1.5 pt-0.5">
                      {lic.fileKinds.map((k) => (
                        <span
                          key={k}
                          className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/40 text-muted-foreground uppercase border border-white/5"
                        >
                          {k}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-end sm:items-center gap-3 shrink-0">
                  <span className="font-display font-black text-lg text-primary">
                    {formatUSD(price)}
                  </span>
                  <button
                    type="button"
                    onClick={() => remove(item)}
                    className="w-8 h-8 rounded-lg bg-surface hover:bg-destructive/10 text-muted-foreground hover:text-destructive flex items-center justify-center transition-colors"
                    title={t("cart.remove")}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}

          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors pt-3"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t("cart.continue")}</span>
          </Link>
        </div>

        <div className="lg:col-span-5 p-6 rounded-2xl bg-surface/50 border border-border/80 space-y-6">
          <h2 className="font-display font-bold text-lg text-foreground">
            {t("co.review")}
          </h2>

          <div className="space-y-3 text-xs border-b border-border/60 pb-4">
            <div className="flex justify-between text-muted-foreground">
              <span>{lang === "pt" ? "Total de itens" : "Total items"}</span>
              <span className="font-mono text-foreground font-bold">{items.length}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>{lang === "pt" ? "Moeda de cobrança" : "Billing currency"}</span>
              <span className="font-mono text-foreground font-bold">USD (US$)</span>
            </div>
          </div>

          <div className="flex items-baseline justify-between">
            <span className="font-display font-bold text-base text-foreground">
              {t("cart.subtotal")}
            </span>
            <div className="text-right">
              <span className="font-display font-black text-3xl text-primary">
                {formatUSD(subtotal)}
              </span>
              <span className="block text-[10px] text-muted-foreground font-mono uppercase">
                USD
              </span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-black/30 border border-white/5 space-y-1.5 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5 text-foreground font-semibold">
              <ShieldCheck className="w-4 h-4 text-primary" />
              <span>{lang === "pt" ? "Sem cadastro ou senha" : "No account required"}</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              {lang === "pt"
                ? "Os arquivos masters e o recibo da licença serão liberados instantaneamente após o pagamento."
                : "Master files and license receipt are made available immediately after payment confirmation."}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate({ to: "/checkout" })}
            className="w-full py-3.5 rounded-xl bg-primary text-primary-foreground font-display font-bold text-sm hover:scale-102 active:scale-98 transition-all shadow-lg flex items-center justify-center gap-2"
          >
            <span>{t("cart.checkout")}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
