"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);
const KEY = "yahya-basket-v1";

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);

  // Restore after mount so the server and client render the same first pass.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(KEY);
      if (saved) setItems(JSON.parse(saved));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(items));
    } catch {}
  }, [items, ready]);

  const add = useCallback((line) => {
    setItems((prev) => {
      const match = prev.findIndex(
        (i) => i.slug === line.slug && i.size === line.size && i.color === line.color
      );
      if (match > -1) {
        const next = [...prev];
        next[match] = { ...next[match], qty: next[match].qty + line.qty };
        return next;
      }
      return [...prev, line];
    });
  }, []);

  const setQty = useCallback((index, qty) => {
    setItems((prev) =>
      qty < 1
        ? prev.filter((_, i) => i !== index)
        : prev.map((item, i) => (i === index ? { ...item, qty } : item))
    );
  }, []);

  // Stable identity — the order page uses this inside an effect, and a new
  // function on every render would restart the polling loop.
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => {
    const count = items.reduce((n, i) => n + i.qty, 0);
    return { items, add, setQty, clear, count, ready };
  }, [items, add, setQty, clear, ready]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}

export function shillings(n) {
  return new Intl.NumberFormat("en-KE").format(n);
}
