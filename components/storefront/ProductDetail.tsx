"use client";
import { Drawer } from "@/components/ui/Drawer";
import { ProductArt } from "@/components/ui/ProductArt";
import { money } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { Product } from "@/lib/products";

export function ProductDetail({ product, onClose, onAdded }: { product: Product | null; onClose: () => void; onAdded: () => void }) {
  const { addToCart, products } = useStore();
  // read the live record so stock edits from the dashboard are reflected
  const p = product ? products.find((x) => x.id === product.id) ?? product : null;
  return (
    <Drawer open={!!p} onClose={onClose} title={p?.name ?? "Product"} side="center">
      {p && (
        <div className="grid gap-6 p-6 sm:grid-cols-2">
          <div className="aspect-square rounded-2xl bg-surface">
            <ProductArt category={p.category} tint={p.tint} slug={p.slug} className="h-full w-full p-[14%]" />
          </div>
          <div className="flex flex-col">
            <p className="text-[13px] font-medium text-muted">{p.category}</p>
            <p className="display mt-1 text-[28px] font-semibold tabular-nums">{money(p.price)}</p>
            <p className="mt-1 text-[15px] text-muted">{p.subtitle}</p>
            <p className="mt-4 text-[15px] leading-relaxed">{p.description}</p>
            <p className={`mt-4 text-[13px] font-medium ${p.stock <= 0 ? "text-danger" : p.stock <= 5 ? "text-warn" : "text-success"}`}>
              {p.stock <= 0 ? "Sold out" : p.stock <= 5 ? `Only ${p.stock} left` : "In stock"}
            </p>
            <button
              disabled={p.stock <= 0}
              onClick={() => { addToCart(p.id); onClose(); onAdded(); }}
              className="mt-auto h-12 rounded-full bg-accent text-[15px] font-medium text-white transition-[background-color,transform] hover:bg-accent-hover active:scale-[0.98] disabled:bg-surface disabled:text-muted"
            >
              {p.stock <= 0 ? "Unavailable" : "Add to cart"}
            </button>
          </div>
        </div>
      )}
    </Drawer>
  );
}
