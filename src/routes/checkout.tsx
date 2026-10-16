import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  ShieldCheck,
  CreditCard,
  Lock,
  ArrowLeft,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { useCart } from "../lib/cart";
import { useCatalog, priceFor } from "../lib/catalog";
import { useI18n } from "../lib/i18n";
import { formatUSD } from "../lib/money";
import { toast } from "sonner";
import { CoverArt } from "../components/CoverArt";

export const Route = createFileRoute("/checkout")({
  component: CheckoutPage,
});

function CheckoutPage() {
  const { items, clear } = useCart();
  const { data: catalog, isLoading } = useCatalog();
  const { t, tl, lang } = useI18n();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const beats = catalog?.beats ?? [];
  const licenses = catalog?.licenses ?? [];

  const cartEntries = items.map((item) => {
    const beat = beats.find((b) => b.id === item.beatId);
    const lic = licenses.find((l) => l.id === item.licenseId);
    const price = beat && lic ? priceFor(beat, lic) : 0;
    return { item, beat, lic, price };
  });

  const totalCents = cartEntries.reduce((sum, e) => sum + e.price, 0);

  const stripeKey = import.meta.env["VITE_STRIPE_PUBLISHABLE_KEY"];
  const isStripeConfigured = Boolean(stripeKey);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-sm text-muted-foreground">
        {t("common.loading")}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-display font-black text-2xl text-foreground">
          {t("co.empty")}
        </h1>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t("cart.continue")}</span>
        </Link>
      </div>
    );
  }

  const handleTestSandboxOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error(t("co.errName"));
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      toast.error(t("co.errEmail"));
      return;
    }
    if (!agreedTerms) {
      toast.error(t("co.errTerms"));
      return;
    }

    setSubmitting(true);

    try {
      const orderId = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const orderData = {
        id: orderId,
        buyerName: name.trim(),
        buyerEmail: email.trim(),
        createdAt: new Date().toISOString(),
        status: "paid",
        totalCents,
        currency: "USD",
        items: cartEntries.map((e) => ({
          beatId: e.beat?.id,
          beatTitle: e.beat?.title,
          beatSlug: e.beat?.slug,
          licenseId: e.lic?.id,
          licenseName: e.lic ? tl(e.lic.name) : "",
          priceCents: e.price,
          fileKinds: e.lic?.fileKinds ?? ["mp3"],
          files: e.beat?.privateFiles ?? { mp3: "/previews/demo-1.mp3" },
        })),
        isSandbox: true,
      };

      const existingOrders = JSON.parse(localStorage.getItem("mussi_orders") ?? "{}");
      existingOrders[orderId] = orderData;
      localStorage.setItem("mussi_orders", JSON.stringify(existingOrders));

      clear();

      toast.success(lang === "pt" ? "Pedido simulado com sucesso!" : "Sandbox test order generated!");
      navigate({ to: "/pedido/$id", params: { id: orderId } });
    } catch {
      toast.error(t("co.failed"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="space-y-1">
        <Link
          to="/carrinho"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{lang === "pt" ? "Voltar ao carrinho" : "Back to cart"}</span>
        </Link>
        <h1 className="font-display font-black text-3xl text-foreground tracking-tight">
          {t("co.title")}
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground">
          {t("co.sub")}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-7 space-y-6">
          <form onSubmit={handleTestSandboxOrder} className="space-y-5">
            <div className="p-6 rounded-2xl bg-surface/50 border border-border/80 space-y-4">
              <h2 className="font-display font-bold text-base text-foreground flex items-center gap-2">
                <Lock className="w-4 h-4 text-primary" />
                <span>{lang === "pt" ? "Dados da Licença & Entrega" : "License & Delivery Info"}</span>
              </h2>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  {t("co.name")} *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Marcus Miller / Stage Name"
                  className="w-full px-4 py-2.5 rounded-xl bg-surface border border-border/80 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  {t("co.email")} *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="artist@example.com"
                  className="w-full px-4 py-2.5 rounded-xl bg-surface border border-border/80 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                />
                <span className="block text-[11px] text-muted-foreground">
                  {lang === "pt"
                    ? "Para onde enviaremos o recibo e os links seguros de download."
                    : "Where we send your receipt and secure download access."}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-surface/30 border border-border/80 flex items-start gap-3">
              <input
                type="checkbox"
                id="terms-check"
                checked={agreedTerms}
                onChange={(e) => setAgreedTerms(e.target.checked)}
                className="mt-1 w-4 h-4 rounded border-border text-primary focus:ring-primary bg-surface cursor-pointer"
              />
              <label htmlFor="terms-check" className="text-xs text-muted-foreground leading-relaxed cursor-pointer select-none">
                {t("co.terms")} (
                <Link to="/licencas" target="_blank" className="text-primary hover:underline">
                  {t("nav.licenses")}
                </Link>
                {" & "}
                <Link to="/termos" target="_blank" className="text-primary hover:underline">
                  {t("legal.terms")}
                </Link>
                )
              </label>
            </div>

            <div className="p-4 rounded-2xl bg-surface/60 border border-primary/20 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                <CreditCard className="w-4 h-4 text-primary" />
                <span>
                  {isStripeConfigured
                    ? "Stripe Checkout (Live / Test)"
                    : lang === "pt"
                    ? "Modo de Desenvolvimento & Sandbox"
                    : "Development & Sandbox Mode"}
                </span>
              </div>

              <p className="text-xs text-muted-foreground leading-relaxed">
                {isStripeConfigured
                  ? t("co.processed")
                  : lang === "pt"
                  ? "As credenciais do Stripe de produção ainda não foram informadas nas variáveis de ambiente. Para que você possa testar e verificar todo o fluxo de compra, pedido e liberação de downloads sem custos, use o botão de simulação segura abaixo."
                  : "Live Stripe credentials have not yet been set in environment variables. To allow testing the full checkout, order receipt, and file download workflow, use the verified sandbox simulation below."}
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl bg-primary text-primary-foreground font-display font-bold text-sm hover:scale-102 active:scale-98 transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                <span>
                  {t("co.pay", { total: formatUSD(totalCents) })} (Sandbox)
                </span>
              </button>
            </div>

            <p className="text-[11px] text-muted-foreground/80 leading-relaxed text-center">
              {t("co.currency")}
            </p>
          </form>
        </div>

        <div className="md:col-span-5 p-5 rounded-2xl bg-surface/40 border border-border/80 space-y-4">
          <h3 className="font-display font-bold text-base text-foreground pb-2 border-b border-border/60">
            {t("co.review")}
          </h3>

          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {cartEntries.map(({ item, beat, lic, price }) => (
              <div
                key={`${item.beatId}-${item.licenseId}`}
                className="flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {beat && (
                    <CoverArt
                      title={beat.title}
                      hue={beat.coverHue}
                      coverUrl={beat.coverUrl}
                      size="sm"
                      className="w-9 h-9 rounded-lg shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <span className="font-bold text-foreground truncate block">
                      {beat?.title ?? "Beat"}
                    </span>
                    <span className="text-muted-foreground text-[11px]">
                      {lic ? tl(lic.name) : ""}
                    </span>
                  </div>
                </div>
                <span className="font-mono font-bold text-primary shrink-0">
                  {formatUSD(price)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-border/60 flex items-baseline justify-between">
            <span className="font-display font-bold text-base text-foreground">
              {t("co.total")}
            </span>
            <div className="text-right">
              <span className="font-display font-black text-2xl text-primary">
                {formatUSD(totalCents)}
              </span>
              <span className="block text-[10px] text-muted-foreground font-mono uppercase">
                USD
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
