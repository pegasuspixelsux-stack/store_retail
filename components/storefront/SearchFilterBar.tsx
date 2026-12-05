"use client";
import { motion } from "motion/react";
import { CATEGORIES } from "@/lib/products";
import { Chevron, Close, Search } from "@/components/ui/Icons";

export type Sort = "featured" | "low" | "high";
type Props = {
  query: string; setQuery: (q: string) => void;
  category: string; setCategory: (c: string) => void;
  sort: Sort; setSort: (s: Sort) => void;
  inStock: boolean; setInStock: (b: boolean) => void;
};

export function SearchFilterBar({ query, setQuery, category, setCategory, sort, setSort, inStock, setInStock }: Props) {
  return (
    <section aria-label="Search and filter" className="mx-auto w-full max-w-[1280px] px-5 pt-8 sm:px-8 sm:pt-10">

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        <div className="relative lg:w-[420px]">
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="search" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products" aria-label="Search products"
            className="h-12 w-full appearance-none rounded-full bg-surface pl-12 pr-11 text-[16px] outline-none placeholder:text-muted focus:bg-white focus:ring-2 focus:ring-accent [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-black/5 hover:text-ink">
              <Close className="size-4" />
            </button>
          )}
        </div>

        <div className="flex flex-1 flex-wrap items-center gap-2" role="group" aria-label="Category">
          {["All", ...CATEGORIES].map((c) => {
            const active = category === c;
            return (
              <button key={c} onClick={() => setCategory(c)} aria-pressed={active}
                className={`relative h-10 rounded-full px-4 text-[14px] font-medium transition-colors ${active ? "text-white" : "text-ink hover:bg-surface"}`}>
                {active && <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
                <span className="relative">{c}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <label className="flex cursor-pointer select-none items-center gap-2 text-[14px] text-muted">
            <button type="button" role="switch" aria-checked={inStock} aria-label="In stock only" onClick={() => setInStock(!inStock)}
              className={`relative h-6 w-10 rounded-full transition-colors ${inStock ? "bg-accent" : "bg-black/15"}`}>
              <motion.span className="absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow-sm" animate={{ x: inStock ? 16 : 0 }} transition={{ type: "spring", stiffness: 600, damping: 36 }} />
            </button>
            In stock
          </label>
          <div className="relative">
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort products"
              className="h-10 appearance-none rounded-full bg-surface pl-4 pr-9 text-[14px] font-medium outline-none focus:ring-2 focus:ring-accent">
              <option value="featured">Featured</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
            </select>
            <Chevron className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          </div>
        </div>
      </div>
    </section>
  );
}
