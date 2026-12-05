"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { SEED_USERS, hashPassword, type Role, type StaffUser } from "./auth";
import { SEED_ORDERS, SEED_PRODUCTS, type Order, type OrderStatus, type Product } from "./products";

type CartLine = { id: string; qty: number };
type User = { id: string; email: string; name: string; role: Role };
export type UserInput = { name: string; email: string; role: Role; active: boolean; password?: string };
export type Settings = { showcaseEnabled: boolean; showcaseHeading: string; showcaseText: string; showcaseImage: string; logo: string; storeName: string; address: string; email: string; whatsapp: string; phone: string; lowStockThreshold: number; showLowStockBadge: boolean };
export const DEFAULT_SETTINGS: Settings = { showcaseEnabled: true, showcaseHeading: "Nosotros: a small team making everyday things better", showcaseText: "We started Form with a simple idea: the things you use every day should be well made, honest about what they are, and built to last.\n\nEvery product in our catalog is chosen by hand. We look at materials, craft and how it holds up after years, not just on the first day. If we wouldn't use it at our own desks, we don't sell it.\n\nWe work with small makers, keep our range tight and answer every message ourselves. Questions, ideas or a product you wish existed? Write to us. We read everything.", showcaseImage: "/nosotros-sample.svg", logo: "", storeName: "Form", address: "", email: "", whatsapp: "", phone: "", lowStockThreshold: 5, showLowStockBadge: true };

type Store = {
  ready: boolean;
  products: Product[];
  orders: Order[];
  cart: CartLine[];
  cartCount: number;
  cartTotal: number;
  user: User | null;
  users: StaffUser[];
  addUser: (u: UserInput) => string | null;
  updateUser: (id: string, u: UserInput) => string | null;
  deleteUser: (id: string) => string | null;
  settings: Settings;
  updateSettings: (patch: Partial<Settings>) => void;
  addToCart: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clearCart: () => void;
  upsertProduct: (p: Product) => void;
  addProducts: (ps: Product[]) => void;
  deleteProduct: (id: string) => void;
  setOrderStatus: (id: string, s: OrderStatus) => void;
  login: (email: string, password: string) => User | null;
  signOut: () => void;
};

const Ctx = createContext<Store | null>(null);
const KEY = "store_retail:v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>(SEED_ORDERS);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [users, setUsers] = useState<StaffUser[]>(SEED_USERS);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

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
        if (Array.isArray(s.users) && s.users.length) setUsers(s.users);
        if (s.sessionId) setSessionId(s.sessionId);
        if (s.settings) setSettings({ ...DEFAULT_SETTINGS, ...s.settings });
      }
    } catch {}
    setReady(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(KEY, JSON.stringify({ products, orders, cart, sessionId, users, settings }));
  }, [ready, products, orders, cart, sessionId, users, settings]);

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
  const addProducts = useCallback((ps: Product[]) => setProducts((cur) => [...ps, ...cur]), []);
  const deleteProduct = useCallback((id: string) => {
    setProducts((ps) => ps.filter((p) => p.id !== id));
    setCart((c) => c.filter((l) => l.id !== id));
  }, []);
  const setOrderStatus = useCallback((id: string, status: OrderStatus) => {
    setOrders((os) => os.map((o) => (o.id === id ? { ...o, status } : o)));
  }, []);
  const user = useMemo<User | null>(() => {
    const u = users.find((x) => x.id === sessionId && x.active);
    return u ? { id: u.id, email: u.email, name: u.name, role: u.role } : null;
  }, [users, sessionId]);
  const login = useCallback((email: string, password: string) => {
    const u = users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase() && x.active);
    if (!u || u.passwordHash !== hashPassword(u.email, password)) return null;
    setSessionId(u.id);
    return { id: u.id, email: u.email, name: u.name, role: u.role };
  }, [users]);
  const validate = (u: UserInput, skipId?: string): string | null => {
    if (!u.name.trim()) return "Name is required.";
    if (!/^\S+@\S+\.\S+$/.test(u.email.trim())) return "Enter a valid email address.";
    if (users.some((x) => x.id !== skipId && x.email.toLowerCase() === u.email.trim().toLowerCase())) return "That email is already in use.";
    return null;
  };
  const adminsAfter = (next: StaffUser[]) => next.some((x) => x.role === "admin" && x.active);
  const addUser = useCallback((u: UserInput) => {
    if (user?.role !== "admin") return "Only admins can manage users.";
    const err = validate(u) ?? ((u.password ?? "").length < 6 ? "Password must be at least 6 characters." : null);
    if (err) return err;
    const email = u.email.trim().toLowerCase();
    setUsers((us) => [...us, { id: `u${Date.now().toString(36)}`, name: u.name.trim(), email, role: u.role, active: u.active, passwordHash: hashPassword(email, u.password!) }]);
    return null;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, users]);
  const updateUser = useCallback((id: string, u: UserInput) => {
    if (user?.role !== "admin") return "Only admins can manage users.";
    const cur = users.find((x) => x.id === id);
    if (!cur) return "User not found.";
    const err = validate(u, id) ?? (u.password && u.password.length < 6 ? "Password must be at least 6 characters." : null);
    if (err) return err;
    if (id === user.id && (u.role !== "admin" || !u.active)) return "You can't remove your own admin access.";
    const email = u.email.trim().toLowerCase();
    const next = users.map((x) => x.id !== id ? x : { ...x, name: u.name.trim(), email, role: u.role, active: u.active,
      passwordHash: u.password ? hashPassword(email, u.password) : email !== x.email ? "" : x.passwordHash });
    if (next.find((x) => x.id === id)!.passwordHash === "") return "Set a new password when changing the email.";
    if (!adminsAfter(next)) return "At least one active admin is required.";
    setUsers(next);
    return null;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, users]);
  const deleteUser = useCallback((id: string) => {
    if (user?.role !== "admin") return "Only admins can manage users.";
    if (id === user.id) return "You can't delete your own account.";
    const next = users.filter((x) => x.id !== id);
    if (!adminsAfter(next)) return "At least one active admin is required.";
    setUsers(next);
    return null;
  }, [user, users]);
  const updateSettings = useCallback((patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch })), []);
  const signOut = useCallback(() => setSessionId(null), []);

  const value = useMemo<Store>(() => {
    // Drop lines for products that no longer exist.
    const lines = cart.filter((l) => products.some((p) => p.id === l.id && p.published !== false));
    return {
      ready, products, orders, cart: lines, user, users, addUser, updateUser, deleteUser, settings, updateSettings,
      cartCount: lines.reduce((n, l) => n + l.qty, 0),
      cartTotal: lines.reduce((n, l) => n + l.qty * (products.find((p) => p.id === l.id)?.price ?? 0), 0),
      addToCart, setQty, clearCart, upsertProduct, addProducts, deleteProduct, setOrderStatus, login, signOut,
    };
  }, [ready, products, orders, cart, user, users, addUser, updateUser, deleteUser, settings, updateSettings, addToCart, setQty, clearCart, upsertProduct, addProducts, deleteProduct, setOrderStatus, login, signOut]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used within StoreProvider");
  return v;
}
