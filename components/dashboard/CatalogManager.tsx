"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { money } from "@/lib/format";
import { CATEGORIES, type Product } from "@/lib/products";
import { Drawer } from "@/components/ui/Drawer";
import { Eye, EyeOff, ListView, Pencil, Plus, Search, TilesView, Trash } from "@/components/ui/Icons";
import { ProductImage } from "@/components/ui/ProductImage";
import { resizeImage } from "@/lib/image";
import { ProductImporter } from "./ProductImporter";

const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const empty = (): Product => ({ id: "", slug: "", name: "", subtitle: "", description: "", price: 0, category: "Audio", stock: 0, tint: "#6E6E73" });

export function CatalogManager() {
  const { products, upsertProduct, deleteProduct } = useStore();
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Product | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [view, setView] = useState<"list" | "tiles">("list");
  const [importing, setImporting] = useState(false);
  const [imgErr, setImgErr] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const rows = products.filter((p) => `${p.name} ${p.category}`.toLowerCase().includes(q.trim().toLowerCase()));
  const open = (p: Product | null) => { setErrors({}); setImgErr(""); setIsNew(!p); setEditing(p ? { ...p } : empty()); };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const err: Record<string, string> = {};
    if (!editing.name.trim()) err.name = "Name is required.";
    if (!(editing.price > 0)) err.price = "Enter a price above 0.";
    if (!Number.isInteger(editing.stock) || editing.stock < 0) err.stock = "Stock must be a whole number, 0 or more.";
    setErrors(err);
    if (Object.keys(err).length) return;
    const id = editing.id || `p${Date.now()}`;
    upsertProduct({ ...editing, id, slug: editing.slug || slugify(editing.name) });
    setEditing(null);
  };

  const input = (bad?: string) => `mt-1.5 h-11 w-full rounded-xl border bg-white px-3.5 text-[15px] outline-none focus:ring-2 ${bad ? "border-danger focus:ring-danger/40" : "border-hairline focus:ring-accent"}`;
  const onImage = async (f?: File) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) return setImgErr("Choose an image file (PNG, JPG, SVG or WebP).");
    if (f.size > 5 * 1024 * 1024) return setImgErr("Image must be under 5 MB.");
    try { const image = await resizeImage(f, 800, true); setEditing((p) => (p ? { ...p, image } : p)); setImgErr(""); } catch { setImgErr("Could not read that image."); }
  };
  const set = <K extends keyof Product>(k: K, v: Product[K]) => setEditing((p) => (p ? { ...p, [k]: v } : p));

  const actions = (p: Product) => {
    const live = p.published !== false, btn = "inline-grid size-9 place-items-center rounded-full align-middle text-muted hover:bg-surface";
    return (<>
      <button onClick={() => upsertProduct({ ...p, published: !live })} aria-pressed={live} aria-label={live ? `Unpublish ${p.name}` : `Publish ${p.name}`} title={live ? "Published — click to unpublish" : "Unpublished — click to publish"}
        className={`${btn} ${live ? "text-success" : ""} hover:text-ink`}>{live ? <Eye className="size-[18px]" /> : <EyeOff className="size-[18px]" />}</button>
      <button onClick={() => open(p)} aria-label={`Edit ${p.name}`} title="Edit" className={`${btn} hover:text-accent`}><Pencil className="size-[18px]" /></button>
      <button onClick={() => deleteProduct(p.id)} aria-label={`Delete ${p.name}`} title="Delete" className={`${btn} hover:text-danger`}><Trash className="size-[18px]" /></button>
    </>);
  };
  const stockBadge = (p: Product) => (
    <button role="switch" aria-checked={p.stock > 0} aria-label={`${p.name} in stock`} onClick={() => upsertProduct({ ...p, stock: p.stock > 0 ? 0 : 10 })}
      className={`rounded-full px-3 py-1 text-[12px] font-medium ${p.stock <= 0 ? "bg-danger/10 text-danger" : p.stock <= 5 ? "bg-warn/10 text-warn" : "bg-success/10 text-success"}`}>
      {p.stock <= 0 ? "Sold out" : <>{p.stock}<span className="hidden sm:inline"> in stock</span></>}
    </button>
  );

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search catalog" aria-label="Search catalog"
            className="h-11 w-full rounded-full bg-white pl-10 pr-4 text-[15px] shadow-[0_0_0_1px_rgba(0,0,0,0.06)] outline-none focus:ring-2 focus:ring-accent" />
        </div>
        <div role="group" aria-label="Catalog layout" className="ml-auto flex items-center gap-1 rounded-full bg-white p-1 shadow-[0_0_0_1px_rgba(0,0,0,0.06)]">
          {([["list", "List", ListView], ["tiles", "Tiles", TilesView]] as const).map(([id, label, Icon]) => (
            <button key={id} type="button" onClick={() => setView(id)} aria-pressed={view === id} aria-label={`${label} view`} title={`${label} view`}
              className={`grid size-9 place-items-center rounded-full transition-colors ${view === id ? "bg-ink text-white" : "text-muted hover:text-ink"}`}><Icon className="size-[18px]" /></button>
          ))}
        </div>
        <button onClick={() => setImporting(true)} className="h-11 rounded-full bg-white px-4 text-[14px] font-medium shadow-[0_0_0_1px_rgba(0,0,0,0.1)] hover:bg-surface">Import</button>
        <button onClick={() => open(null)} className="flex h-11 items-center gap-1.5 rounded-full bg-accent pl-4 pr-5 text-[14px] font-medium text-white hover:bg-accent-hover active:scale-[0.98]">
          <Plus className="size-4" /> Add product
        </button>
      </div>

      {view === "tiles" && (
        <>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3" aria-label="Products">
            {rows.map((p) => (
              <li key={p.id} className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.06)]">
                <div className={`relative aspect-square bg-surface ${p.published === false ? "opacity-60" : ""}`}>
                  <ProductImage p={p} artClassName="p-[14%]" />
                  {p.published === false && <span className="absolute left-2 top-2 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-muted">Draft</span>}
                </div>
                <div className="flex flex-1 flex-col p-3 sm:p-4">
                  <p className="truncate text-[14px] font-semibold">{p.name}</p>
                  <p className="text-[12px] text-muted">{p.category}</p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[15px] font-medium tabular-nums">{money(p.price)}</span>
                    {stockBadge(p)}
                  </div>
                  <div className="-mx-1.5 mt-2 flex justify-end border-t border-hairline pt-2">{actions(p)}</div>
                </div>
              </li>
            ))}
          </ul>
          {rows.length === 0 && <p className="mt-4 rounded-2xl bg-white px-5 py-10 text-center text-muted shadow-[0_0_0_1px_rgba(0,0,0,0.06)]">No products found.</p>}
        </>
      )}

      {view === "list" && <div className="mt-4 overflow-x-auto rounded-2xl bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.06)]">
        <table className="w-full text-left text-[14px]">
          <thead className="text-[12px] uppercase tracking-wider text-muted">
            <tr className="border-b border-hairline">
              {["Image", "Product", "Category", "Price", "Stock", ""].map((h, i) => <th key={i} scope="col" className={`px-3 py-3 font-medium sm:px-5 ${i === 2 ? "hidden sm:table-cell" : ""}`}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-b border-hairline last:border-0">
                <td className="w-16 px-3 py-2.5 sm:px-5"><div className={`size-11 overflow-hidden rounded-lg bg-surface ${p.published === false ? "opacity-50" : ""}`}><ProductImage p={p} artClassName="p-1" /></div></td>
                <td className="px-3 py-3.5 font-medium sm:px-5"><span className={p.published === false ? "text-muted" : ""}>{p.name}</span>{p.published === false && <span className="ml-2 rounded-full bg-black/5 px-2 py-0.5 text-[11px] font-medium text-muted">Draft</span>}</td>
                <td className="hidden px-5 py-3.5 text-muted sm:table-cell">{p.category}</td>
                <td className="px-3 py-3.5 tabular-nums sm:px-5">{money(p.price)}</td>
                <td className="px-3 py-3.5 sm:px-5">
                  <button role="switch" aria-checked={p.stock > 0} aria-label={`${p.name} in stock`}
                    onClick={() => upsertProduct({ ...p, stock: p.stock > 0 ? 0 : 10 })}
                    className={`rounded-full px-3 py-1 text-[12px] font-medium ${p.stock <= 0 ? "bg-danger/10 text-danger" : p.stock <= 5 ? "bg-warn/10 text-warn" : "bg-success/10 text-success"}`}>
                    {p.stock <= 0 ? "Sold out" : <>{p.stock}<span className="hidden sm:inline"> in stock</span></>}
                  </button>
                </td>
                <td className="px-3 py-3.5 text-right whitespace-nowrap sm:px-5">
                  {actions(p)}
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="px-5 py-10 text-center text-muted">No products found.</td></tr>}
          </tbody>
        </table>
      </div>}

      <ProductImporter open={importing} onClose={() => setImporting(false)} />

      <Drawer open={!!editing} onClose={() => setEditing(null)} title={isNew ? "Add product" : "Edit product"} side="right">
        {editing && (
          <form onSubmit={save} noValidate className="flex min-h-full flex-col gap-4 p-6">
            <div>
              <p className="text-[13px] font-medium">Image</p>
              <div className="mt-1.5 flex items-center gap-4">
                <div className="size-20 shrink-0 overflow-hidden rounded-xl bg-surface"><ProductImage p={editing} artClassName="p-2" /></div>
                <div>
                  <label htmlFor="f-img" className="inline-flex h-10 cursor-pointer items-center rounded-full bg-surface px-4 text-[14px] font-medium hover:bg-black/5 focus-within:ring-2 focus-within:ring-accent">
                    {editing.image ? "Replace image" : "Upload image"}
                    <input id="f-img" type="file" accept="image/*" className="sr-only" onChange={(e) => { onImage(e.target.files?.[0]); e.target.value = ""; }} />
                  </label>
                  {editing.image && <button type="button" onClick={() => set("image", undefined)} className="ml-3 text-[13px] text-accent hover:underline">Remove</button>}
                  <p className="mt-1.5 text-[12px]" role={imgErr ? "alert" : undefined}>{imgErr ? <span className="text-danger">{imgErr}</span> : <span className="text-muted">Square works best. Without one, a placeholder is shown.</span>}</p>
                </div>
              </div>
            </div>
            <div>
              <label htmlFor="f-name" className="text-[13px] font-medium">Name</label>
              <input id="f-name" value={editing.name} onChange={(e) => set("name", e.target.value)} aria-invalid={!!errors.name} className={input(errors.name)} />
              {errors.name && <p className="mt-1 text-[13px] text-danger">{errors.name}</p>}
            </div>
            <div>
              <label htmlFor="f-sub" className="text-[13px] font-medium">Subtitle</label>
              <input id="f-sub" value={editing.subtitle} onChange={(e) => set("subtitle", e.target.value)} className={input()} />
            </div>
            <div>
              <label htmlFor="f-desc" className="text-[13px] font-medium">Description</label>
              <textarea id="f-desc" rows={3} value={editing.description} onChange={(e) => set("description", e.target.value)} className={`${input()} h-auto py-2.5`} />
            </div>
            <div>
              <label htmlFor="f-cat" className="text-[13px] font-medium">Category</label>
              <select id="f-cat" value={editing.category} onChange={(e) => set("category", e.target.value as Product["category"])} className={input()}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="f-price" className="text-[13px] font-medium">Price (USD)</label>
                <input id="f-price" type="number" inputMode="decimal" min="0" step="0.01" value={editing.price || ""} onChange={(e) => set("price", Number(e.target.value))} aria-invalid={!!errors.price} className={input(errors.price)} />
                {errors.price && <p className="mt-1 text-[13px] text-danger">{errors.price}</p>}
              </div>
              <div>
                <label htmlFor="f-stock" className="text-[13px] font-medium">Stock</label>
                <input id="f-stock" type="number" inputMode="numeric" min="0" step="1" value={editing.stock} onChange={(e) => set("stock", Number(e.target.value))} aria-invalid={!!errors.stock} className={input(errors.stock)} />
                {errors.stock && <p className="mt-1 text-[13px] text-danger">{errors.stock}</p>}
              </div>
            </div>
            <div className="mt-auto flex gap-3 pt-4">
              <button type="button" onClick={() => setEditing(null)} className="h-12 flex-1 rounded-full bg-surface text-[15px] font-medium hover:bg-black/5">Cancel</button>
              <button type="submit" className="h-12 flex-1 rounded-full bg-accent text-[15px] font-medium text-white hover:bg-accent-hover active:scale-[0.98]">{isNew ? "Add product" : "Save changes"}</button>
            </div>
          </form>
        )}
      </Drawer>
    </div>
  );
}
