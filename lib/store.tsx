"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { SEED_ORDERS, SEED_PRODUCTS, type Order, type OrderStatus, type Product } from "./products";

type CartLine = { id: string; qty: number };
type User = { email: string; name: string };

type Store = {
  ready: boolean;
  products: Product[];
  orders: Order[];
  cart: CartLine[];
  cartCount: number;
  cartTotal: number;
  user: User | null;
  addToCart: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clearCart: () => void;
  upsertProduct: (p: Product) => void;
  deleteProduct: (id: string) => void;
  setOrderStatus: (id: string, s: OrderStatus) => void;
  signIn: (email: string) => void;
  signOut: () => void;
};

const Ctx = createContext<Store | null>(null);
const KEY = "store_retail:v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>(SEED_ORDERS);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [user, setUser] = useState<User | null>(null);

  // Hydrate from localStorage after mount to avoid server/client mismatch.
  /* eslint-disable react-hooks/set-state-in-effect -- one-time external-storage hydration */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (s.products) setProducts(s.products);
        if (s.orders) setOrders(s.orders);
        if (s.cart) setCart(s.cart);
        if (s.user) setUser(s.user);
      }
    } catch {}
    setReady(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(KEY, JSON.stringify({ products, orders, cart, user }));
  }, [ready, products, orders, cart, user]);

  const addToCart = useCallback((id: string) => {
    setCart((c) => {
      const line = c.find((l) => l.id === id);
      return line ? c.map((l) => (l.id === id ? { ...l, qty: l.qty + 1 } : l)) : [...c, { id, qty: 1 }];
    });
  }, []);
  const setQty = useCallback((id: string, qty: number) => {
    setCart((c) => (qty <= 0 ? c.filter((l) => l.id !== id) : c.map((l) => (l.id === id ? { ...l, qty } : l))));
  }, []);
  const clearCart = useCallback(() => setCart([]), []);
  const upsertProduct = useCallback((p: Product) => {
    setProducts((ps) => (ps.some((x) => x.id === p.id) ? ps.map((x) => (x.id === p.id ? p : x)) : [p, ...ps]));
  }, []);
  const deleteProduct = useCallback((id: string) => {
    setProducts((ps) => ps.filter((p) => p.id !== id));
    setCart((c) => c.filter((l) => l.id !== id));
  }, []);
  const setOrderStatus = useCallback((id: string, status: OrderStatus) => {
    setOrders((os) => os.map((o) => (o.id === id ? { ...o, status } : o)));
  }, []);
  const signIn = useCallback((email: string) => {
    const name = email.split("@")[0].replace(/[._]/g, " ");
    setUser({ email, name: name.charAt(0).toUpperCase() + name.slice(1) });
  }, []);
  const signOut = useCallback(() => setUser(null), []);

  const value = useMemo<Store>(() => {
    // Drop lines for products that no longer exist.
    const lines = cart.filter((l) => products.some((p) => p.id === l.id));
    return {
      ready, products, orders, cart: lines, user,
      cartCount: lines.reduce((n, l) => n + l.qty, 0),
      cartTotal: lines.reduce((n, l) => n + l.qty * (products.find((p) => p.id === l.id)?.price ?? 0), 0),
      addToCart, setQty, clearCart, upsertProduct, deleteProduct, setOrderStatus, signIn, signOut,
    };
  }, [ready, products, orders, cart, user, addToCart, setQty, clearCart, upsertProduct, deleteProduct, setOrderStatus, signIn, signOut]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used within StoreProvider");
  return v;
}
