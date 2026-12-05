"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { CATEGORIES } from "@/lib/products";
import { Check, Chevron, Close, Search, Sliders } from "@/components/ui/Icons";

export type Sort = "featured" | "low" | "high";
const SORTS: [Sort, string][] = [["featured", "Featured"], ["low", "Price: Low to High"], ["high", "Price: High to Low"]];
type Props = {
  query: string; setQuery: (q: string) => void;
  category: string; setCategory: (c: string) => void;
  sort: Sort; setSort: (s: Sort) => void;
};

export function SearchFilterBar({ query, setQuery, category, setCategory, sort, setSort }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <section aria-label="Search and filter" className="mx-auto w-full max-w-[1280px] px-5 pt-6 sm:px-8 sm:pt-10">

      <div className="flex flex-col gap-3 lg:flex-row lg:gap-4 lg:items-center">
        <div className="relative lg:w-[420px]">
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="search" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products" aria-label="Search products"
            className="h-12 w-full appearance-none rounded-full bg-surface pl-12 pr-24 text-[16px] outline-none placeholder:text-muted focus:bg-white focus:ring-2 focus:ring-accent lg:pr-11 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-14 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-black/5 hover:text-ink lg:right-2">
              <Close className="size-4" />
            </button>
          )}
          {/* Mobile only: sort lives inside the search bar */}
          <div className="absolute right-1.5 top-1/2 -translate-y-1/2 lg:hidden">
            <button type="button" onClick={() => setOpen((o) => !o)} aria-label="Sort and filter" aria-expanded={open} aria-haspopup="menu"
              className={`grid size-9 place-items-center rounded-full transition-colors ${open || sort !== "featured" ? "bg-ink text-white" : "bg-white text-ink shadow-sm"}`}>
              <Sliders className="size-[18px]" />
            </button>
            {open && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
                <motion.div role="menu" initial={{ opacity: 0, y: -4, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.15 }}
                  className="absolute right-0 top-11 z-20 w-48 origin-top-right rounded-2xl bg-white p-1.5 shadow-lg ring-1 ring-black/5">
                  {SORTS.map(([v, label]) => (
                    <button key={v} role="menuitemradio" aria-checked={sort === v} onClick={() => { setSort(v); setOpen(false); }}
                      className="flex h-10 w-full items-center justify-between rounded-xl px-3 text-left text-[14px] hover:bg-surface">
                      {label}{sort === v && <Check className="size-4 text-accent" />}
                    </button>
                  ))}
                </motion.div>
              </>
            )}
          </div>
        </div>

        <div className="-mx-5 flex flex-1 snap-x items-center gap-2 overflow-x-auto overscroll-x-contain px-5 [-ms-overflow-style:none] [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden" role="group" aria-label="Category">
          {["All", ...CATEGORIES].map((c) => {
            const active = category === c;
            return (
              <button key={c} onClick={() => setCategory(c)} aria-pressed={active}
                className={`relative h-10 shrink-0 snap-start rounded-full px-4 text-[14px] font-medium transition-colors ${active ? "text-white" : "text-ink hover:bg-surface"}`}>
                {active && <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
                <span className="relative">{c}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative hidden lg:block">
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
