"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { trackAddToCart } from "./track";

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  image: string | null;
  price: number;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  count: number;
  subtotal: number;
  add: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

const STORAGE_KEY = "obm-cart";
const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw) as CartItem[]);
    } catch {
      // Corrupt or unavailable storage — start with an empty cart.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage full or disabled — the cart still works for this page view.
    }
  }, [items, loaded]);

  const value = useMemo<CartContextValue>(() => {
    const add: CartContextValue["add"] = (item, quantity = 1) => {
      setItems((rows) => {
        const existing = rows.find((r) => r.productId === item.productId);
        if (existing) {
          return rows.map((r) =>
            r.productId === item.productId ? { ...r, quantity: r.quantity + quantity } : r,
          );
        }
        return [...rows, { ...item, quantity }];
      });
      trackAddToCart(window.location.pathname, item.productId);
    };
    return {
      items,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      add,
      setQuantity: (productId, quantity) =>
        setItems((rows) =>
          rows.map((r) => (r.productId === productId ? { ...r, quantity: Math.max(1, quantity) } : r)),
        ),
      remove: (productId) => setItems((rows) => rows.filter((r) => r.productId !== productId)),
      clear: () => setItems([]),
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
