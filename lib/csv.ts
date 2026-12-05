import { CATEGORIES, type Product } from "./products";

export const CSV_HEADERS = ["name", "subtitle", "description", "category", "price", "stock", "published"] as const;
export const SAMPLE_ROWS: string[][] = [
  ["Halo Headphones", "Wireless, adaptive noise control", "Over-ear headphones with 40-hour battery.", "Audio", "299", "12", "yes"],
  ["Linen Desk Mat", "Felt and vegan leather, 90 cm", "A two-layer desk mat that quiets keystrokes.", "Workspace", "59.50", "30", "yes"],
  ["Leather Card Case", "Vegetable-tanned, slim", "A slim card case in full-grain leather.", "Accessories", "45", "0", "no"],
];

const esc = (v: string) => (/[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
export const sampleCsv = () => [CSV_HEADERS as readonly string[], ...SAMPLE_ROWS].map((r) => r.map(esc).join(",")).join("\r\n");

/** RFC 4180-ish parser: quoted fields, escaped quotes, CRLF/LF, and ; or , delimiters (Excel locales). */
export function parseCsv(text: string): string[][] {
  const src = text.replace(/^﻿/, "");
  const first = src.split(/\r?\n/, 1)[0] ?? "";
  const delim = (first.match(/;/g)?.length ?? 0) > (first.match(/,/g)?.length ?? 0) ? ";" : ",";
  const rows: string[][] = []; let row: string[] = [], cur = "", q = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (q) { if (c === '"') { if (src[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === delim) { row.push(cur); cur = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && src[i + 1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; }
    else cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim()));
}

export type ImportRow = { line: number; product?: Product; errors: string[] };
const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const TINTS: Record<string, string> = { Audio: "#6E6E73", Workspace: "#8E8E93", Accessories: "#7A7A80", Home: "#A1A1A6" };

export function toProducts(rows: string[][]): { rows: ImportRow[]; headerError?: string } {
  const [head, ...body] = rows;
  if (!head) return { rows: [], headerError: "The file is empty." };
  const idx = Object.fromEntries(CSV_HEADERS.map((h) => [h, head.findIndex((c) => c.trim().toLowerCase() === h)]));
  const missing = (["name", "category", "price", "stock"] as const).filter((h) => idx[h] < 0);
  if (missing.length) return { rows: [], headerError: `Missing column${missing.length > 1 ? "s" : ""}: ${missing.join(", ")}. Use the sample file as a template.` };
  const get = (r: string[], h: (typeof CSV_HEADERS)[number]) => (idx[h] >= 0 ? (r[idx[h]] ?? "").trim() : "");
  const stamp = Date.now();
  return {
    rows: body.map((r, n) => {
      const errors: string[] = [];
      const name = get(r, "name");
      const cat = CATEGORIES.find((c) => c.toLowerCase() === get(r, "category").toLowerCase());
      const price = Number(get(r, "price").replace(",", "."));
      const stock = Number(get(r, "stock"));
      if (!name) errors.push("Name is required");
      if (!cat) errors.push(`Category must be one of ${CATEGORIES.join(", ")}`);
      if (!(price > 0)) errors.push("Price must be above 0");
      if (!Number.isInteger(stock) || stock < 0) errors.push("Stock must be a whole number, 0 or more");
      const pub = get(r, "published").toLowerCase();
      const product: Product | undefined = errors.length ? undefined : {
        id: `p${stamp.toString(36)}${n}`, slug: slugify(name), name, subtitle: get(r, "subtitle"), description: get(r, "description"),
        category: cat!, price, stock, tint: TINTS[cat!], published: !["no", "false", "0", "draft"].includes(pub),
      };
      return { line: n + 2, product, errors };
    }),
  };
}
