"use client";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useStore } from "@/lib/store";
import type { Product } from "@/lib/products";
import { money } from "@/lib/format";
import { ProductArt } from "@/components/ui/ProductArt";
import { Plus } from "@/components/ui/Icons";

function Card({ p, onOpen }: { p: Product; onOpen: (p: Product) => void }) {
  const { addToCart } = useStore();
  const sold = p.stock <= 0;
  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }}
      transition={{ type: "spring", stiffness: 420, damping: 40 }}
      className="group"
    >
      <button onClick={() => onOpen(p)} className="block w-full text-left" aria-label={`View ${p.name}`}>
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-surface">
          <ProductArt category={p.category} tint={p.tint} slug={p.slug} className="h-full w-full p-[14%] transition-transform duration-500 ease-out group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
          {sold && <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-[12px] font-medium text-muted">Sold out</span>}
          {!sold && p.stock <= 5 && <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-[12px] font-medium text-warn">Only {p.stock} left</span>}
        </div>
        <div className="mt-3 px-1">
          <h3 className="text-[16px] font-semibold leading-snug">{p.name}</h3>
          <p className="mt-0.5 line-clamp-1 text-[14px] text-muted">{p.subtitle}</p>
        </div>
      </button>
      <div className="mt-2 flex items-center justify-between px-1">
        <span className="text-[16px] font-medium tabular-nums">{money(p.price)}</span>
        <button
          onClick={() => addToCart(p.id)} disabled={sold}
          aria-label={`Add ${p.name} to cart`}
          className="flex h-9 items-center gap-1 rounded-full bg-accent pl-3 pr-3.5 text-[13px] font-medium text-white transition-[background-color,transform] hover:bg-accent-hover active:scale-[0.96] disabled:bg-surface disabled:text-muted disabled:active:scale-100"
        >
          <Plus className="size-4" /> Add
        </button>
      </div>
    </motion.li>
  );
}

export function ProductGrid({ items, onOpen, onReset }: { items: Product[]; onOpen: (p: Product) => void; onReset: () => void }) {
  return (
    <section aria-label="Products" className="mx-auto w-full max-w-[1280px] flex-1 px-5 pb-24 pt-10 sm:px-8">
      <p className="mb-5 text-[14px] text-muted" aria-live="polite">{items.length} {items.length === 1 ? "product" : "products"}</p>
      <LayoutGroup>
        <ul className="grid grid-cols-1 gap-x-5 gap-y-10 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout" initial={false}>
            {items.map((p) => <Card key={p.id} p={p} onOpen={onOpen} />)}
          </AnimatePresence>
        </ul>
      </LayoutGroup>
      {items.length === 0 && (
        <div className="py-24 text-center">
          <p className="display text-[22px] font-semibold">No matches</p>
          <p className="mt-1 text-muted">Try a different search or clear your filters.</p>
          <button onClick={onReset} className="mt-5 h-10 rounded-full bg-surface px-5 text-[14px] font-medium hover:bg-black/5">Reset filters</button>
        </div>
      )}
    </section>
  );
}
