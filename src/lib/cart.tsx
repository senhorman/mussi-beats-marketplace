import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export interface CartItem {
  beatId: string;
  licenseId: string;
}

interface Ctx {
  items: CartItem[];
  add: (i: CartItem) => boolean;
  remove: (i: CartItem) => void;
  has: (i: CartItem) => boolean;
  clear: () => void;
}
const CartCtx = createContext<Ctx | null>(null);
const KEY = "mussi-cart-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      if (Array.isArray(raw))
        setItems(
          raw.filter((x) => typeof x?.beatId === "string" && typeof x?.licenseId === "string").slice(0, 50),
        );
    } catch {
      /* ignore corrupt cart */
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, ready]);

  const has = useCallback(
    (i: CartItem) => items.some((x) => x.beatId === i.beatId && x.licenseId === i.licenseId),
    [items],
  );
  const add = useCallback(
    (i: CartItem) => {
      if (has(i)) return false;
      setItems((p) => [...p, i]);
      return true;
    },
    [has],
  );
  const remove = useCallback(
    (i: CartItem) => setItems((p) => p.filter((x) => !(x.beatId === i.beatId && x.licenseId === i.licenseId))),
    [],
  );
  const clear = useCallback(() => setItems([]), []);
  return <CartCtx.Provider value={{ items, add, remove, has, clear }}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart outside provider");
  return c;
}
