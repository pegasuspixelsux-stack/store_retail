"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { money } from "@/lib/format";
import { CATEGORIES, type Product } from "@/lib/products";
import { Drawer } from "@/components/ui/Drawer";
import { Plus, Search, Trash } from "@/components/ui/Icons";

const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const empty = (): Product => ({ id: "", slug: "", name: "", subtitle: "", description: "", price: 0, category: "Audio", stock: 0, tint: "#6E6E73" });

export function CatalogManager() {
  const { products, upsertProduct, deleteProduct } = useStore();
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Product | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const rows = products.filter((p) => `${p.name} ${p.category}`.toLowerCase().includes(q.trim().toLowerCase()));
  const open = (p: Product | null) => { setErrors({}); setIsNew(!p); setEditing(p ? { ...p } : empty()); };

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
  const set = <K extends keyof Product>(k: K, v: Product[K]) => setEditing((p) => (p ? { ...p, [k]: v } : p));

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search catalog" aria-label="Search catalog"
            className="h-11 w-full rounded-full bg-white pl-10 pr-4 text-[15px] shadow-[0_0_0_1px_rgba(0,0,0,0.06)] outline-none focus:ring-2 focus:ring-accent" />
        </div>
        <button onClick={() => open(null)} className="ml-auto flex h-11 items-center gap-1.5 rounded-full bg-accent pl-4 pr-5 text-[14px] font-medium text-white hover:bg-accent-hover active:scale-[0.98]">
          <Plus className="size-4" /> Add product
        </button>
      </div>

      <div className="mt-4 overflow-x-auto rounded-2xl bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.06)]">
        <table className="w-full text-left text-[14px]">
          <thead className="text-[12px] uppercase tracking-wider text-muted">
            <tr className="border-b border-hairline">
              {["Product", "Category", "Price", "Stock", ""].map((h, i) => <th key={i} scope="col" className={`px-3 py-3 font-medium sm:px-5 ${i === 1 ? "hidden sm:table-cell" : ""}`}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-b border-hairline last:border-0">
                <td className="px-3 py-3.5 font-medium sm:px-5">{p.name}</td>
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
                  <button onClick={() => open(p)} className="mr-1 text-accent hover:underline sm:mr-3" aria-label={`Edit ${p.name}`}>Edit</button>
                  <button onClick={() => deleteProduct(p.id)} className="inline-grid size-8 place-items-center rounded-full align-middle text-muted hover:bg-surface hover:text-danger" aria-label={`Delete ${p.name}`}><Trash className="size-[18px]" /></button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={5} className="px-5 py-10 text-center text-muted">No products found.</td></tr>}
          </tbody>
        </table>
      </div>

      <Drawer open={!!editing} onClose={() => setEditing(null)} title={isNew ? "Add product" : "Edit product"} side="right">
        {editing && (
          <form onSubmit={save} noValidate className="flex min-h-full flex-col gap-4 p-6">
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
