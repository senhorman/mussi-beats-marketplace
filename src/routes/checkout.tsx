import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { ShieldCheck, CreditCard, Lock, ArrowLeft, Loader2, Phone, Mail, User } from "lucide-react";
import { useCart } from "../lib/cart";
import { useCatalog, priceFor } from "../lib/catalog";
import { useI18n } from "../lib/i18n";
import { formatUSD } from "../lib/money";
import { toast } from "sonner";
import { CoverArt } from "../components/CoverArt";
import { createPaypalOrder, capturePaypalOrder, paypalConfigured } from "../lib/paypal";

export const Route = createFileRoute("/checkout")({
  component: CheckoutPage,
});

interface PayPalButtonsInstance {
  render: (target: HTMLElement | string) => Promise<void>;
  close: () => void;
}

interface PayPalNamespace {
  paypal?: {
    Buttons: (opts: {
      style?: Record<string, string | number>;
      createOrder: () => Promise<string>;
      onApprove: (data: { orderID: string }) => Promise<void>;
      onCancel?: () => void;
      onError?: (err: unknown) => void;
    }) => PayPalButtonsInstance;
  };
}

function loadPaypalSdk(clientId: string): Promise<void> {
  const w = window as unknown as PayPalNamespace;
  if (w.paypal) return Promise.resolve();
  return new Promise<void>((resolve, reject) => {
    const existing = document.getElementById("paypal-sdk") as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("paypal sdk")));
      return;
    }
    const s = document.createElement("script");
    s.id = "paypal-sdk";
    s.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(clientId)}&currency=USD&intent=capture&components=buttons`;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("paypal sdk"));
    document.head.appendChild(s);
  });
}

function CheckoutPage() {
  const { items, clear } = useCart();
  const { data: catalog, isLoading } = useCatalog();
  const { t, tl, lang } = useI18n();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [serverConfigured, setServerConfigured] = useState<boolean | null>(null);
  const [sdkReady, setSdkReady] = useState(false);
  const [sdkError, setSdkError] = useState(false);

  const buttonsRef = useRef<PayPalButtonsInstance | null>(null);
  const paypalHostRef = useRef<HTMLDivElement | null>(null);
  const itemsRef = useRef(items);
  const approveRef = useRef<(orderId: string) => Promise<void>>(async () => {});

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const clientId = import.meta.env["VITE_PAYPAL_CLIENT_ID"] as string | undefined;

  const beats = catalog?.beats ?? [];
  const licenses = catalog?.licenses ?? [];

  const cartEntries = items.map((item) => {
    const beat = beats.find((b) => b.id === item.beatId);
    const lic = licenses.find((l) => l.id === item.licenseId);
    const price = beat && lic ? priceFor(beat, lic) : 0;
    return { item, beat, lic, price };
  });

  const totalCents = cartEntries.reduce((sum, e) => sum + e.price, 0);

  const nameOk = name.trim().length > 1;
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const phoneOk = phone.replace(/\D/g, "").length >= 8;
  const canPay = nameOk && emailOk && phoneOk && agreedTerms && items.length > 0;

  useEffect(() => {
    let mounted = true;
    paypalConfigured()
      .then((r) => {
        if (mounted) setServerConfigured(r.configured);
      })
      .catch(() => {
        if (mounted) setServerConfigured(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!clientId) return;
    let mounted = true;
    loadPaypalSdk(clientId)
      .then(() => {
        if (mounted) setSdkReady(true);
      })
      .catch(() => {
        if (mounted) setSdkError(true);
      });
    return () => {
      mounted = false;
    };
  }, [clientId]);

  const handleApprove = useCallback(
    async (orderID: string) => {
      try {
        const captured = await capturePaypalOrder({ data: { orderId: orderID } });
        const orderId = captured.id || orderID;
        try {
          const buyers = JSON.parse(localStorage.getItem("mussi_buyers") ?? "{}");
          buyers[orderId] = { name: name.trim(), email: email.trim(), phone: phone.trim() };
          localStorage.setItem("mussi_buyers", JSON.stringify(buyers));
        } catch {
          /* ignore storage errors */
        }
        clear();
        toast.success(lang === "pt" ? "Pagamento confirmado!" : "Payment confirmed!");
        navigate({ to: "/pedido/$id", params: { id: orderId } });
      } catch {
        toast.error(t("co.failed"));
      }
    },
    [clear, email, lang, name, navigate, phone, t],
  );

  useEffect(() => {
    approveRef.current = handleApprove;
  }, [handleApprove]);

  useEffect(() => {
    const w = window as unknown as PayPalNamespace;
    if (!sdkReady || !w.paypal || !paypalHostRef.current) return;

    buttonsRef.current?.close();
    buttonsRef.current = null;

    if (!canPay) return;

    const buttons = w.paypal.Buttons({
      style: { layout: "vertical", color: "gold", shape: "rect", label: "paypal", height: 48 },
      createOrder: async () => {
        const res = await createPaypalOrder({
          data: {
            lines: itemsRef.current.map((i) => ({ beatId: i.beatId, licenseId: i.licenseId })),
          },
        });
        return res.id;
      },
      onApprove: async (data) => {
        await approveRef.current(data.orderID);
      },
      onCancel: () => {
        toast.info(lang === "pt" ? "Pagamento cancelado." : "Payment canceled.");
      },
      onError: () => {
        toast.error(t("co.failed"));
      },
    });

    buttonsRef.current = buttons;
    void buttons.render(paypalHostRef.current).catch(() => setSdkError(true));

    return () => {
      buttonsRef.current?.close();
      buttonsRef.current = null;
    };
  }, [canPay, lang, sdkReady, t]);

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
        <h1 className="font-display font-black text-2xl text-foreground">{t("co.empty")}</h1>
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

  const paypalReady = Boolean(clientId) && serverConfigured === true;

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
        <h1 className="font-display font-black text-3xl text-foreground tracking-tight">{t("co.title")}</h1>
        <p className="text-xs sm:text-sm text-muted-foreground">{t("co.sub")}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-7 space-y-6">
          <div className="p-6 rounded-2xl bg-surface/50 border border-border/80 space-y-4">
            <h2 className="font-display font-bold text-base text-foreground flex items-center gap-2">
              <Lock className="w-4 h-4 text-primary" />
              <span>{lang === "pt" ? "Dados da Licença & Entrega" : "License & Delivery Info"}</span>
            </h2>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-primary" />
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
              <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-primary" />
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
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-primary" />
                {t("co.phone")} *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+55 (11) 90000-0000"
                className="w-full px-4 py-2.5 rounded-xl bg-surface border border-border/80 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
              />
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

          <div className="p-5 rounded-2xl bg-surface/60 border border-primary/20 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-foreground">
              <CreditCard className="w-4 h-4 text-primary" />
              <span>{paypalReady ? "PayPal" : t("co.paypalDisabledTitle")}</span>
            </div>

            {paypalReady ? (
              <>
                <p className="text-xs text-muted-foreground leading-relaxed">{t("co.paypalNote")}</p>
                {sdkError ? (
                  <p className="text-xs text-destructive">{t("co.failed")}</p>
                ) : !canPay ? (
                  <p className="text-xs text-muted-foreground">
                    {lang === "pt"
                      ? "Preencha nome, e-mail, telefone e aceite os termos para liberar o pagamento."
                      : "Fill in name, email, phone and accept the terms to enable payment."}
                  </p>
                ) : !sdkReady ? (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground py-3">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{t("co.paypalLoading")}</span>
                  </div>
                ) : null}
                <div ref={paypalHostRef} />
              </>
            ) : (
              <p className="text-xs text-muted-foreground leading-relaxed">{t("co.paypalDisabledBody")}</p>
            )}
          </div>

          <p className="text-[11px] text-muted-foreground/80 leading-relaxed text-center flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-primary" />
            {t("co.currency")}
          </p>
        </div>

        <div className="md:col-span-5 p-5 rounded-2xl bg-surface/40 border border-border/80 space-y-4">
          <h3 className="font-display font-bold text-base text-foreground pb-2 border-b border-border/60">
            {t("co.review")}
          </h3>

          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {cartEntries.map(({ item, beat, lic, price }) => (
              <div key={`${item.beatId}-${item.licenseId}`} className="flex items-center justify-between gap-3 text-xs">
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
                    <span className="font-bold text-foreground truncate block">{beat?.title ?? "Beat"}</span>
                    <span className="text-muted-foreground text-[11px]">{lic ? tl(lic.name) : ""}</span>
                  </div>
                </div>
                <span className="font-mono font-bold text-primary shrink-0">{formatUSD(price)}</span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-border/60 flex items-baseline justify-between">
            <span className="font-display font-bold text-base text-foreground">{t("co.total")}</span>
            <div className="text-right">
              <span className="font-display font-black text-2xl text-primary">{formatUSD(totalCents)}</span>
              <span className="block text-[10px] text-muted-foreground font-mono uppercase">USD</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
