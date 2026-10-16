import { createServerFn } from "@tanstack/react-start";
import { DEMO_BEATS, DEMO_LICENSES } from "./demo-data";

/**
 * PayPal orders (Orders v2) — ALL of this runs server-side only.
 *
 * Environment variables (server, never exposed to the browser):
 *   PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET, PAYPAL_ENV ("sandbox" | "live")
 * Client-side only:
 *   VITE_PAYPAL_CLIENT_ID  (public client id used to render the Smart Buttons)
 *
 * Prices are resolved from the committed catalog on the server, so the total
 * never trusts what the browser sends.
 */

export interface PayPalLine {
  beatId: string;
  licenseId: string;
}

interface ResolvedLine {
  beatId: string;
  licenseId: string;
  title: string;
  priceCents: number;
}

function env(name: string): string | undefined {
  const p = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  return p?.env?.[name];
}

function apiBase(): string {
  return env("PAYPAL_ENV") === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";
}

function resolveLine(line: PayPalLine): ResolvedLine | null {
  const beat = DEMO_BEATS.find((b) => b.id === line.beatId);
  const lic = DEMO_LICENSES.find((l) => l.id === line.licenseId);
  if (!beat || !lic || !lic.active) return null;
  const priceCents = beat.licensePrices?.[lic.id] ?? lic.priceCents;
  return { beatId: beat.id, licenseId: lic.id, title: beat.title, priceCents };
}

async function getAccessToken(): Promise<string> {
  const clientId = env("PAYPAL_CLIENT_ID");
  const secret = env("PAYPAL_CLIENT_SECRET");
  if (!clientId || !secret) throw new Error("PAYPAL_NOT_CONFIGURED");

  const res = await fetch(`${apiBase()}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${btoa(`${clientId}:${secret}`)}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!res.ok) throw new Error("PAYPAL_AUTH_FAILED");
  const json = (await res.json()) as { access_token?: string };
  if (!json.access_token) throw new Error("PAYPAL_AUTH_FAILED");
  return json.access_token;
}

function money(cents: number): string {
  return (cents / 100).toFixed(2);
}

export const paypalConfigured = createServerFn({ method: "GET" }).handler(async () => {
  return { configured: Boolean(env("PAYPAL_CLIENT_ID") && env("PAYPAL_CLIENT_SECRET")) };
});

export const createPaypalOrder = createServerFn({ method: "POST" })
  .validator((input: { lines: PayPalLine[] }) => input)
  .handler(async ({ data }) => {
    if (!Array.isArray(data.lines) || data.lines.length === 0) throw new Error("EMPTY_CART");

    const resolved: ResolvedLine[] = [];
    for (const line of data.lines) {
      const r = resolveLine(line);
      if (!r) throw new Error("INVALID_ITEM");
      resolved.push(r);
    }
    const total = resolved.reduce((sum, r) => sum + r.priceCents, 0);

    const token = await getAccessToken();
    const res = await fetch(`${apiBase()}/v2/checkout/orders`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [
          {
            amount: {
              currency_code: "USD",
              value: money(total),
              breakdown: { item_total: { currency_code: "USD", value: money(total) } },
            },
            items: resolved.map((r) => ({
              name: r.title,
              quantity: "1",
              unit_amount: { currency_code: "USD", value: money(r.priceCents) },
              sku: `${r.beatId}::${r.licenseId}`,
              category: "DIGITAL_GOODS",
            })),
          },
        ],
        application_context: {
          brand_name: "Mussy",
          user_action: "PAY_NOW",
          shipping_preference: "NO_SHIPPING",
        },
      }),
    });

    if (!res.ok) {
      throw new Error(`PAYPAL_ORDER_FAILED ${res.status}`);
    }
    const json = (await res.json()) as { id?: string };
    if (!json.id) throw new Error("PAYPAL_ORDER_FAILED");
    return { id: json.id };
  });

export const capturePaypalOrder = createServerFn({ method: "POST" })
  .validator((input: { orderId: string }) => input)
  .handler(async ({ data }) => {
    const token = await getAccessToken();
    const res = await fetch(`${apiBase()}/v2/checkout/orders/${encodeURIComponent(data.orderId)}/capture`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    });
    const json = (await res.json()) as { id?: string; status?: string };
    if (!res.ok) throw new Error(`PAYPAL_CAPTURE_FAILED ${res.status}`);
    return { id: json.id ?? data.orderId, status: json.status ?? "UNKNOWN" };
  });

export const getPaypalOrder = createServerFn({ method: "GET" })
  .validator((input: { orderId: string }) => input)
  .handler(async ({ data }) => {
    const token = await getAccessToken();
    const res = await fetch(`${apiBase()}/v2/checkout/orders/${encodeURIComponent(data.orderId)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error(`PAYPAL_FETCH_FAILED ${res.status}`);

    const json = (await res.json()) as {
      id?: string;
      status?: string;
      payer?: { email_address?: string; name?: { given_name?: string; surname?: string } };
      purchase_units?: Array<{ items?: Array<{ sku?: string }> }>;
    };

    const items = json.purchase_units?.[0]?.items ?? [];
    const lines: PayPalLine[] = items
      .map((it) => {
        const [beatId, licenseId] = String(it.sku ?? "").split("::");
        return { beatId: beatId ?? "", licenseId: licenseId ?? "" };
      })
      .filter((l) => l.beatId && l.licenseId);

    return {
      id: json.id ?? data.orderId,
      status: json.status ?? "UNKNOWN",
      lines,
      payerEmail: json.payer?.email_address ?? null,
    };
  });
