import { CATEGORIES, CATEGORY_LABEL, type Product } from "./products";

// Spanish column names shown in the sample; English names are still accepted when importing.
export const CSV_HEADERS = ["nombre", "subtitulo", "descripcion", "categoria", "precio", "stock", "publicado"] as const;
type Col = (typeof CSV_HEADERS)[number];
const ALIASES: Record<Col, string[]> = {
  nombre: ["nombre", "name"], subtitulo: ["subtitulo", "subtítulo", "subtitle"], descripcion: ["descripcion", "descripción", "description"],
  categoria: ["categoria", "categoría", "category"], precio: ["precio", "price"], stock: ["stock"], publicado: ["publicado", "published"],
};
export const SAMPLE_ROWS: string[][] = [
  ["Auriculares Halo", "Inalámbricos, con cancelación de ruido", "Auriculares con 40 horas de batería.", "Audio", "299", "12", "sí"],
  ["Alfombrilla de lino", "Fieltro y cuero vegano, 90 cm", "Alfombrilla de dos capas que amortigua el sonido del teclado.", "Espacio de trabajo", "59.50", "30", "sí"],
  ["Tarjetero de cuero", "Curtido vegetal, delgado", "Tarjetero delgado de cuero de grano completo.", "Accesorios", "45", "0", "no"],
];

const esc = (v: string) => (/[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
export const sampleCsv = () => [CSV_HEADERS as readonly string[], ...SAMPLE_ROWS].map((r) => r.map(esc).join(";")).join("\r\n");

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();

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
const slugify = (s: string) => norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const TINTS: Record<string, string> = { Audio: "#476385", Workspace: "#597ca6", Accessories: "#4583ba", Home: "#7a96b8" };
const NO = ["no", "false", "0", "borrador", "draft"];

export function toProducts(rows: string[][]): { rows: ImportRow[]; headerError?: string } {
  const [head, ...body] = rows;
  if (!head) return { rows: [], headerError: "El archivo está vacío." };
  const heads = head.map(norm);
  const idx = Object.fromEntries(CSV_HEADERS.map((h) => [h, heads.findIndex((c) => ALIASES[h].map(norm).includes(c))])) as Record<Col, number>;
  const missing = (["nombre", "categoria", "precio", "stock"] as const).filter((h) => idx[h] < 0);
  if (missing.length) return { rows: [], headerError: `Falta${missing.length > 1 ? "n las columnas" : " la columna"}: ${missing.join(", ")}. Usá el archivo de ejemplo como plantilla.` };
  const get = (r: string[], h: Col) => (idx[h] >= 0 ? (r[idx[h]] ?? "").trim() : "");
  const stamp = Date.now();
  return {
    rows: body.map((r, n) => {
      const errors: string[] = [];
      const name = get(r, "nombre");
      const raw = norm(get(r, "categoria"));
      const cat = CATEGORIES.find((c) => norm(c) === raw || norm(CATEGORY_LABEL[c]) === raw);
      const price = Number(get(r, "precio").replace(",", "."));
      const stock = Number(get(r, "stock"));
      if (!name) errors.push("El nombre es obligatorio");
      if (!cat) errors.push(`La categoría debe ser: ${CATEGORIES.map((c) => CATEGORY_LABEL[c]).join(", ")}`);
      if (!(price > 0)) errors.push("El precio debe ser mayor a 0");
      if (!Number.isInteger(stock) || stock < 0) errors.push("El stock debe ser un número entero, 0 o más");
      const product: Product | undefined = errors.length ? undefined : {
        id: `p${stamp.toString(36)}${n}`, slug: slugify(name), name, subtitle: get(r, "subtitulo"), description: get(r, "descripcion"),
        category: cat!, price, stock, tint: TINTS[cat!], published: !NO.includes(norm(get(r, "publicado"))),
      };
      return { line: n + 2, product, errors };
    }),
  };
}
