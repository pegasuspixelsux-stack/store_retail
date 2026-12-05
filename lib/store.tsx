"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { SEED_USERS, hashPassword, type Role, type StaffUser } from "./auth";
import { SEED_ORDERS, SEED_PRODUCTS, type Order, type OrderStatus, type Product } from "./products";

type CartLine = { id: string; qty: number };
type User = { id: string; email: string; name: string; role: Role };
export type UserInput = { name: string; email: string; role: Role; active: boolean; password?: string };
export type Faq = { id: string; q: string; a: string };
export type Settings = { heroEyebrow: string; googleEnabled: boolean; googleRating: number; googleReviews: number; googleUrl: string; hours: string; contactEnabled: boolean; faqEnabled: boolean; faqs: Faq[]; showcaseEnabled: boolean; showcaseHeading: string; showcaseText: string; showcaseImage: string; logo: string; storeName: string; address: string; email: string; whatsapp: string; phone: string; lowStockThreshold: number; showLowStockBadge: boolean };
export const DEFAULT_SETTINGS: Settings = { heroEyebrow: "Nueva colección", googleEnabled: true, googleRating: 4.9, googleReviews: 128, googleUrl: "", hours: "Lun–Vie  9:00–18:00\nSáb  10:00–14:00\nDom  Cerrado", contactEnabled: true, faqEnabled: true, faqs: [
  { id: "f1", q: "¿Cuánto demora el envío?", a: "Los pedidos salen en 1 o 2 días hábiles. La entrega demora entre 3 y 5 días hábiles y te mandamos un enlace de seguimiento por email apenas salga tu pedido." },
  { id: "f2", q: "¿Cuál es la política de devoluciones?", a: "Podés devolver cualquier producto sin uso dentro de los 30 días y te reembolsamos el total. Escribinos y te enviamos una etiqueta prepaga." },
  { id: "f3", q: "¿Los productos tienen garantía?", a: "Sí. Todos los productos tienen 2 años de garantía por defectos de fabricación. Escribinos con tu número de pedido y lo resolvemos." },
  { id: "f4", q: "¿Qué medios de pago aceptan?", a: "Aceptamos las principales tarjetas de crédito y débito, y transferencia bancaria a pedido. Los pagos se procesan de forma segura." },
  { id: "f5", q: "¿Cómo puedo contactarlos?", a: "Usá la sección Contacto de más abajo para escribirnos por email, teléfono o WhatsApp. Respondemos en un día hábil." },
], showcaseEnabled: true, showcaseHeading: "Nosotros: un equipo pequeño que mejora las cosas de todos los días", showcaseText: "Empezamos Form con una idea simple: las cosas que usás todos los días tienen que estar bien hechas, ser honestas con lo que son y durar.\n\nCada producto de nuestro catálogo lo elegimos a mano. Miramos los materiales, la mano de obra y cómo aguanta con los años, no solo el primer día. Si no lo usaríamos en nuestros propios escritorios, no lo vendemos.\n\nTrabajamos con pequeños productores, mantenemos un catálogo acotado y respondemos cada mensaje nosotros mismos. ¿Dudas, ideas o un producto que te gustaría encontrar? Escribinos. Leemos todo.", showcaseImage: "/nosotros-sample.svg", logo: "", storeName: "Form", address: "Av. 18 de Julio 1234, Oficina 5\n11100 Montevideo, Uruguay", email: "hola@form.store", whatsapp: "+598 94 123 456", phone: "+598 94 123 456", lowStockThreshold: 5, showLowStockBadge: true };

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


// One-time migration (settingsV 3): turn untouched English demo content into the Spanish (Uruguay) defaults.
const EN_PRODUCT_NAMES: Record<string, string> = {p1: "Halo Headphones", p2: "Pebble Speaker", p3: "Air Buds", p4: "Studio Monitor Arm", p5: "Linen Desk Mat", p6: "Lumen Desk Lamp", p7: "Form Keyboard", p8: "Dock Charger", p9: "Leather Card Case", p10: "Travel Organiser", p11: "Ceramic Vase", p12: "Merino Throw"};
const EN_CUSTOMERS: Record<string, string> = { "Maya Chen": "Camila Rodríguez", "Jonas Weber": "Matías Pereira", "Priya Nair": "Valentina Silva", "Leo Martins": "Santiago Martínez", "Sofia Rossi": "Sofía Rossi", "Amir Haddad": "Federico Techera" };
const EN_DATES: Record<string, string> = { Today: "Hoy", Yesterday: "Ayer", Mon: "Lun" };
function migrateSettings(cur: Settings): Settings {
  const d = DEFAULT_SETTINGS, n = { ...cur };
  if (n.showcaseHeading.startsWith("Nosotros: a small team")) n.showcaseHeading = d.showcaseHeading;
  if (n.showcaseText.startsWith("We started Form")) n.showcaseText = d.showcaseText;
  if (n.hours.startsWith("Mon")) n.hours = d.hours;
  if (n.address.startsWith("123 Market Street")) n.address = d.address;
  if (n.email === "hello@form.store") n.email = d.email;
  if (n.phone.startsWith("+1 (415)")) n.phone = d.phone;
  if (n.whatsapp.startsWith("+1 415")) n.whatsapp = d.whatsapp;
  if (n.faqs[0]?.q === "How long does shipping take?") n.faqs = d.faqs;
  return n;
}
function migrateProducts(ps: Product[]): Product[] {
  return ps.map((p) => {
    const seed = SEED_PRODUCTS.find((x) => x.id === p.id);
    return seed && EN_PRODUCT_NAMES[p.id] === p.name ? { ...p, name: seed.name, subtitle: seed.subtitle, description: seed.description } : p;
  });
}
function migrateOrders(os: Order[]): Order[] {
  return os.map((o) => ({ ...o, date: EN_DATES[o.date] ?? o.date, customer: EN_CUSTOMERS[o.customer] ?? o.customer }));
}

const Ctx = createContext<Store | null>(null);
const KEY = "store_retail:v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>(SEED_ORDERS);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [users, setUsers] = useState<StaffUser[]>(SEED_USERS);
  const [rawSettings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  // Always layer defaults underneath, so a field added later can never be undefined (e.g. after hot reload).
  const settings = useMemo<Settings>(() => ({ ...DEFAULT_SETTINGS, ...rawSettings }), [rawSettings]);

  // Hydrate from localStorage after mount to avoid server/client mismatch.
  /* eslint-disable react-hooks/set-state-in-effect -- one-time external-storage hydration */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (s.products) setProducts(s.settingsV === 3 ? s.products : migrateProducts(s.products));
        if (s.orders) setOrders(s.settingsV === 3 ? s.orders : migrateOrders(s.orders));
        if (s.cart) setCart(s.cart);
        if (Array.isArray(s.users) && s.users.length) setUsers(s.users);
        if (s.sessionId) setSessionId(s.sessionId);
        if (s.settings) {
          const merged: Settings = { ...DEFAULT_SETTINGS, ...s.settings };
          // One-time: fill empty contact details and image with the new mock-up defaults.
          if (s.settingsV !== 2 && s.settingsV !== 3) for (const k of ["address", "email", "phone", "whatsapp", "hours", "showcaseImage"] as const) if (!merged[k]) merged[k] = DEFAULT_SETTINGS[k];
          setSettings(s.settingsV === 3 ? merged : migrateSettings(merged));
        }
      }
    } catch {}
    setReady(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(KEY, JSON.stringify({ products, orders, cart, sessionId, users, settings, settingsV: 3 }));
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
    if (!u.name.trim()) return "El nombre es obligatorio.";
    if (!/^\S+@\S+\.\S+$/.test(u.email.trim())) return "Ingresá un email válido.";
    if (users.some((x) => x.id !== skipId && x.email.toLowerCase() === u.email.trim().toLowerCase())) return "Ese email ya está en uso.";
    return null;
  };
  const adminsAfter = (next: StaffUser[]) => next.some((x) => x.role === "admin" && x.active);
  const addUser = useCallback((u: UserInput) => {
    if (user?.role !== "admin") return "Solo los administradores pueden gestionar usuarios.";
    const err = validate(u) ?? ((u.password ?? "").length < 6 ? "La contraseña debe tener al menos 6 caracteres." : null);
    if (err) return err;
    const email = u.email.trim().toLowerCase();
    setUsers((us) => [...us, { id: `u${Date.now().toString(36)}`, name: u.name.trim(), email, role: u.role, active: u.active, passwordHash: hashPassword(email, u.password!) }]);
    return null;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, users]);
  const updateUser = useCallback((id: string, u: UserInput) => {
    if (user?.role !== "admin") return "Solo los administradores pueden gestionar usuarios.";
    const cur = users.find((x) => x.id === id);
    if (!cur) return "Usuario no encontrado.";
    const err = validate(u, id) ?? (u.password && u.password.length < 6 ? "La contraseña debe tener al menos 6 caracteres." : null);
    if (err) return err;
    if (id === user.id && (u.role !== "admin" || !u.active)) return "No podés quitarte el acceso de administrador.";
    const email = u.email.trim().toLowerCase();
    const next = users.map((x) => x.id !== id ? x : { ...x, name: u.name.trim(), email, role: u.role, active: u.active,
      passwordHash: u.password ? hashPassword(email, u.password) : email !== x.email ? "" : x.passwordHash });
    if (next.find((x) => x.id === id)!.passwordHash === "") return "Definí una contraseña nueva al cambiar el email.";
    if (!adminsAfter(next)) return "Tiene que haber al menos un administrador activo.";
    setUsers(next);
    return null;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, users]);
  const deleteUser = useCallback((id: string) => {
    if (user?.role !== "admin") return "Solo los administradores pueden gestionar usuarios.";
    if (id === user.id) return "No podés eliminar tu propia cuenta.";
    const next = users.filter((x) => x.id !== id);
    if (!adminsAfter(next)) return "Tiene que haber al menos un administrador activo.";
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
