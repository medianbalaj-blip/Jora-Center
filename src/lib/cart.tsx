import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Product } from "./catalog";

/** Same key and item shape as the live joracenter.com store, so the cart carries into /arka. */
export const CART_KEY = "jora-cart:guest";
const FAV_KEY = "jora-wishlist:guest";
export const MIN_ORDER = 50;

export type CartItem = { id: string; name: string; category: string; size: string; discount: number; imageUrl: string; price: number; stock: number; quantity: number };

const read = <T,>(k: string, f: T): T => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : f; } catch { return f; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };

type Ctx = {
  items: CartItem[]; count: number; subtotal: number;
  open: boolean; setOpen: (v: boolean) => void;
  add: (p: Product, qty?: number) => boolean; setQty: (id: string, q: number) => void; remove: (id: string) => void;
  qtyOf: (id: string) => number;
  favs: string[]; toggleFav: (id: string) => boolean; isFav: (id: string) => boolean;
  pulse: number;
};
const CartCtx = createContext<Ctx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => read<CartItem[]>(CART_KEY, []).filter((i) => i?.id && i.quantity > 0));
  const [favs, setFavs] = useState<string[]>(() => read<string[]>(FAV_KEY, []));
  const [open, setOpen] = useState(false);
  const [pulse, setPulse] = useState(0);
  useEffect(() => write(CART_KEY, items), [items]);
  useEffect(() => write(FAV_KEY, favs), [favs]);
  useEffect(() => {
    const on = (e: StorageEvent) => { if (e.key === CART_KEY) setItems(read(CART_KEY, [])); if (e.key === FAV_KEY) setFavs(read(FAV_KEY, [])); };
    window.addEventListener("storage", on);
    return () => window.removeEventListener("storage", on);
  }, []);

  const add = useCallback((p: Product, qty = 1) => {
    if (p.stock <= 0) return false;
    let ok = true;
    setItems((prev) => {
      const ex = prev.find((i) => i.id === p.id);
      const next = Math.min(p.stock, (ex?.quantity ?? 0) + qty);
      if (ex && next === ex.quantity) { ok = false; return prev; }
      const item: CartItem = { id: p.id, name: p.name, category: p.cat, size: p.size, discount: p.discount, imageUrl: p.imageUrl, price: p.price, stock: p.stock, quantity: next };
      return ex ? prev.map((i) => (i.id === p.id ? item : i)) : [...prev, item];
    });
    setPulse((n) => n + 1);
    return ok;
  }, []);
  const setQty = useCallback((id: string, q: number) => setItems((prev) => prev.flatMap((i) => (i.id !== id ? [i] : q <= 0 ? [] : [{ ...i, quantity: Math.min(i.stock, q) }]))), []);
  const remove = useCallback((id: string) => setItems((prev) => prev.filter((i) => i.id !== id)), []);
  const toggleFav = useCallback((id: string) => { const on = !favs.includes(id); setFavs((f) => (on ? [...f.filter((x) => x !== id), id] : f.filter((x) => x !== id))); return on; }, [favs]);

  const value = useMemo<Ctx>(() => ({
    items, open, setOpen, add, setQty, remove, pulse,
    count: items.reduce((s, i) => s + i.quantity, 0),
    subtotal: items.reduce((s, i) => s + i.quantity * i.price, 0),
    qtyOf: (id) => items.find((i) => i.id === id)?.quantity ?? 0,
    favs, toggleFav, isFav: (id) => favs.includes(id),
  }), [items, open, add, setQty, remove, favs, toggleFav, pulse]);
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export const useCart = () => {
  const c = useContext(CartCtx);
  if (!c) throw new Error("CartProvider missing");
  return c;
};
