"use client";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import type { Product } from "@/lib/products";
import { TopNav } from "./TopNav";
import { MenuDrawer } from "./MenuDrawer";
import { SearchFilterBar, type Sort } from "./SearchFilterBar";
import { ProductGrid } from "./ProductGrid";
import { ProductDetail } from "./ProductDetail";
import { CartDrawer } from "./CartDrawer";
import { Hero } from "./Hero";
import { ShowcaseSection } from "./ShowcaseSection";
import { FaqSection } from "./FaqSection";
import { ContactSection } from "./ContactSection";
import { Footer } from "./Footer";

export function Storefront() {
  const { products } = useStore();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState<Sort>("featured");
  const [menu, setMenu] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) =>
      p.published !== false &&
      (category === "All" || p.category === category) &&
      (!q || `${p.name} ${p.subtitle} ${p.description}`.toLowerCase().includes(q)));
    if (sort === "low") return [...list].sort((a, b) => a.price - b.price);
    if (sort === "high") return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, query, category, sort]);

  const reset = () => { setQuery(""); setCategory("All"); setSort("featured"); };

  return (
    <>
      <TopNav onMenu={() => setMenu(true)} onCart={() => setCartOpen(true)} />
      <main className="flex flex-1 flex-col">
        <Hero />
        <SearchFilterBar {...{ query, setQuery, category, setCategory, sort, setSort }} />
        <ProductGrid items={items} onOpen={setSelected} onReset={reset} />
        <ShowcaseSection />
        <FaqSection />
        <ContactSection />
      </main>
      <Footer />
      <MenuDrawer open={menu} onClose={() => setMenu(false)} onCategory={setCategory} />
      <ProductDetail product={selected} onClose={() => setSelected(null)} onAdded={() => setCartOpen(true)} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
