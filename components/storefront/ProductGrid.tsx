"use client";
import { useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useStore } from "@/lib/store";
import type { Product } from "@/lib/products";
import { money } from "@/lib/format";
import { ProductImage } from "@/components/ui/ProductImage";
import { Chevron, Plus } from "@/components/ui/Icons";

const PAGE_SIZES = [12, 24, 36, 48] as const;

function Card({ p, onOpen }: { p: Product; onOpen: (p: Product) => void }) {
  const { addToCart, settings } = useStore();
  const sold = p.stock <= 0;
  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }}
      transition={{ type: "spring", stiffness: 420, damping: 40 }}
      className="group flex flex-col"
    >
      <button onClick={() => onOpen(p)} className="block w-full flex-1 text-left" aria-label={`Ver ${p.name}`}>
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-wisteria-100">
          <ProductImage p={p} artClassName="p-[10%]" className="transition-transform duration-500 ease-out group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
          {sold && <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-[12px] font-medium text-muted">Agotado</span>}
          {!sold && settings.showLowStockBadge && p.stock <= settings.lowStockThreshold && <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-[12px] font-medium text-warn">Quedan {p.stock}</span>}
        </div>
        <div className="mt-2 min-h-[4.6rem] px-1.5 sm:mt-3 sm:min-h-[4.1rem] sm:px-1">
          <h3 className="text-[17px] font-semibold leading-[1.15] sm:text-[16px] sm:leading-snug"><span>{p.name}</span></h3>
          <p className="mt-0 line-clamp-2 min-h-[2.1rem] text-[13px] leading-[1.3] text-muted sm:mt-0.5 sm:text-[14px] sm:leading-snug sm:line-clamp-1 sm:min-h-0">{p.subtitle}</p>
        </div>
      </button>
      <div className="mt-0.5 flex items-center justify-between gap-2 px-1.5 sm:mt-2.5 sm:px-1">
        <span className="text-[15px] font-medium tabular-nums sm:text-[16px]">{money(p.price)}</span>
        <button
          onClick={() => addToCart(p.id)} disabled={sold}
          aria-label={`Agregar ${p.name} al carrito`}
          className="flex size-10 shrink-0 items-center justify-center gap-1 rounded-full bg-accent text-[13px] sm:h-9 sm:w-auto sm:pl-3 sm:pr-3.5 font-medium text-white transition-[background-color,transform] hover:bg-accent-hover active:scale-[0.96] disabled:bg-surface disabled:text-muted disabled:active:scale-100"
        >
          <Plus className="size-5 sm:size-4" /><span className="hidden sm:inline">Agregar</span>
        </button>
      </div>
    </motion.li>
  );
}

export function ProductGrid({ items, onOpen, onReset }: { items: Product[]; onOpen: (p: Product) => void; onReset: () => void }) {
  const [cols, setCols] = useState<1 | 2>(2);
  const [size, setSize] = useState<number>(PAGE_SIZES[0]);
  const [page, setPage] = useState(1);
  const [seen, setSeen] = useState(items);
  const top = useRef<HTMLElement>(null);
  // New search/filter/sort result → back to page 1 (adjusting state during render, no effect needed).
  if (seen !== items) { setSeen(items); setPage(1); }

  const pages = Math.max(1, Math.ceil(items.length / size));
  const cur = Math.min(page, pages);
  const start = (cur - 1) * size, end = Math.min(start + size, items.length);
  const go = (n: number) => {
    setPage(n);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    top.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };
  // 1 … 4 5 [6] 7 8 … 20
  const nums: (number | "…")[] = [];
  for (let n = 1; n <= pages; n++) if (n === 1 || n === pages || Math.abs(n - cur) <= 1) nums.push(n); else if (nums[nums.length - 1] !== "…") nums.push("…");
  const pbtn = "grid h-10 min-w-10 place-items-center rounded-full px-3 text-[14px] font-medium tabular-nums transition-colors";

  return (
    <section ref={top} aria-label="Productos" className="mx-auto w-full max-w-[1440px] flex-1 px-2 pb-10 pt-10 sm:px-8 sm:pb-36 sm:pt-12">
      <div className="mb-6 flex items-center justify-between px-3 sm:mb-8 sm:px-0">
        <p className="text-[14px] text-muted" aria-live="polite">{items.length > size ? `Mostrando ${start + 1}–${end} de ${items.length} productos` : `${items.length} ${items.length === 1 ? "producto" : "productos"}`}</p>
        <div role="group" aria-label="Diseño de la grilla" className="flex items-center gap-1 rounded-full bg-surface p-1 lg:hidden">
          {([1, 2] as const).map((n) => (
            <button key={n} type="button" onClick={() => setCols(n)} aria-pressed={cols === n} aria-label={`${n} columna${n > 1 ? "s" : ""}`}
              className={`grid size-8 place-items-center rounded-full transition-colors ${cols === n ? "bg-white text-ink shadow-sm" : "text-muted"}`}>
              <span className={`grid gap-[3px] ${n === 1 ? "grid-cols-1" : "grid-cols-2"}`}>
                {Array.from({ length: n === 1 ? 2 : 4 }, (_, i) => <i key={i} className={`block rounded-[2px] bg-current ${n === 1 ? "h-[6px] w-4" : "size-[6px]"}`} />)}
              </span>
            </button>
          ))}
        </div>
      </div>
      <LayoutGroup>
        <ul className={`grid gap-x-2 gap-y-3 sm:gap-x-6 sm:gap-y-14 lg:grid-cols-3 xl:grid-cols-4 ${cols === 1 ? "grid-cols-1" : "grid-cols-2"}`}>
          <AnimatePresence mode="popLayout" initial={false}>
            {items.slice(start, end).map((p) => <Card key={p.id} p={p} onOpen={onOpen} />)}
          </AnimatePresence>
        </ul>
      </LayoutGroup>
      {items.length > 0 && (
        <div className="mt-16 flex flex-col items-center gap-6 px-3 sm:mt-20 sm:px-0 md:flex-row md:justify-between">
          <label className="flex items-center gap-3 text-[14px] text-muted">
            Productos por página
            <span className="relative">
              <select value={size} onChange={(e) => { setSize(Number(e.target.value)); setPage(1); }} aria-label="Productos por página"
                className="h-10 appearance-none rounded-full bg-surface pl-4 pr-9 text-[14px] font-medium text-ink outline-none focus:ring-2 focus:ring-accent">
                {PAGE_SIZES.map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
              <Chevron className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            </span>
          </label>
          {pages > 1 && (
            <nav aria-label="Paginación" className="flex items-center gap-1">
              <button type="button" onClick={() => go(cur - 1)} disabled={cur === 1} aria-label="Página anterior" className={`${pbtn} text-ink hover:bg-surface disabled:text-muted/50 disabled:hover:bg-transparent`}>
                <Chevron className="size-4 rotate-90" />
              </button>
              <span className="px-3 text-[14px] text-muted sm:hidden" aria-live="polite">Página {cur} de {pages}</span>
              <ul className="hidden items-center gap-1 sm:flex">
                {nums.map((n, i) => (
                  <li key={`${n}-${i}`}>
                    {n === "…" ? <span aria-hidden className="grid h-10 min-w-8 place-items-center text-muted">…</span> : (
                      <button type="button" onClick={() => go(n)} aria-label={`Página ${n}`} aria-current={n === cur ? "page" : undefined}
                        className={`${pbtn} ${n === cur ? "bg-ink text-white" : "text-ink hover:bg-surface"}`}>{n}</button>
                    )}
                  </li>
                ))}
              </ul>
              <button type="button" onClick={() => go(cur + 1)} disabled={cur === pages} aria-label="Página siguiente" className={`${pbtn} text-ink hover:bg-surface disabled:text-muted/50 disabled:hover:bg-transparent`}>
                <Chevron className="size-4 -rotate-90" />
              </button>
            </nav>
          )}
        </div>
      )}
      {items.length === 0 && (
        <div className="px-3 py-24 text-center">
          <p className="display text-[22px] font-semibold">Sin resultados</p>
          <p className="mt-1 text-muted">Probá con otra búsqueda o borrá los filtros.</p>
          <button onClick={onReset} className="mt-5 h-10 rounded-full bg-surface px-5 text-[14px] font-medium hover:bg-black/5">Restablecer filtros</button>
        </div>
      )}
    </section>
  );
}
