// Client-side demo auth. Credentials live in the browser's localStorage, so this is NOT real security —
// swap for a server-side session (hashed + salted passwords, httpOnly cookies) before going to production.

export type Role = "admin" | "gerente" | "salesperson";
export type Tab = "overview" | "catalog" | "orders" | "users" | "config";

export type StaffUser = { id: string; name: string; email: string; role: Role; active: boolean; passwordHash: string };

export const ROLES: { id: Role; label: string; blurb: string }[] = [
  { id: "admin", label: "Admin", blurb: "Acceso total: usuarios, configuración, catálogo y pedidos." },
  { id: "gerente", label: "Gerente", blurb: "Gerencia: resumen, catálogo y pedidos." },
  { id: "salesperson", label: "Vendedor", blurb: "Solo pedidos." },
];

const ACCESS: Record<Role, Tab[]> = {
  admin: ["overview", "catalog", "orders", "users", "config"],
  gerente: ["overview", "catalog", "orders"],
  salesperson: ["orders"],
};
export const tabsFor = (role: Role): Tab[] => ACCESS[role];
export const roleLabel = (role: Role) => ROLES.find((r) => r.id === role)?.label ?? role;

// Pure-JS SHA-256 (crypto.subtle is unavailable on non-HTTPS origins such as a LAN IP).
const PRIMES: number[] = [];
for (let n = 2; PRIMES.length < 64; n++) if (PRIMES.every((p) => n % p)) PRIMES.push(n);
const frac = (x: number) => Math.floor((x % 1) * 2 ** 32);
const K = PRIMES.map((p) => frac(Math.cbrt(p)));
const H0 = PRIMES.slice(0, 8).map((p) => frac(Math.sqrt(p)));
const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));

export function sha256Hex(s: string): string {
  const bytes = new TextEncoder().encode(s), l = bytes.length;
  const size = ((l + 9 + 63) >> 6) << 6;
  const buf = new Uint8Array(size); buf.set(bytes); buf[l] = 0x80;
  const dv = new DataView(buf.buffer);
  dv.setUint32(size - 8, Math.floor((l * 8) / 2 ** 32)); dv.setUint32(size - 4, (l * 8) >>> 0);
  const h = H0.slice(), w = new Uint32Array(64);
  for (let o = 0; o < size; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) {
      const t1 = (hh + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
      const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    [a, b, c, d, e, f, g, hh].forEach((v, i) => { h[i] = (h[i] + v) | 0; });
  }
  return h.map((x) => (x >>> 0).toString(16).padStart(8, "0")).join("");
}

export const hashPassword = (email: string, password: string) => sha256Hex(`form:${email.trim().toLowerCase()}:${password}`);

export const DEMO_PASSWORD = "demo1234";
export const DEMO_ACCOUNTS: { email: string; role: Role }[] = [
  { email: "admin@form.store", role: "admin" },
  { email: "gerente@form.store", role: "gerente" },
  { email: "ventas@form.store", role: "salesperson" },
];

export const SEED_USERS: StaffUser[] = [
  { id: "u1", name: "Admin", email: "admin@form.store", role: "admin", active: true, passwordHash: hashPassword("admin@form.store", DEMO_PASSWORD) },
  { id: "u2", name: "Gerente", email: "gerente@form.store", role: "gerente", active: true, passwordHash: hashPassword("gerente@form.store", DEMO_PASSWORD) },
  { id: "u3", name: "Ventas", email: "ventas@form.store", role: "salesperson", active: true, passwordHash: hashPassword("ventas@form.store", DEMO_PASSWORD) },
];
