import type { Product } from "@/lib/products";
import { ProductArt } from "./ProductArt";

/** Uploaded photo when the product has one, otherwise the generated silhouette. */
export function ProductImage({ p, className = "", artClassName = "" }: { p: Product; className?: string; artClassName?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  if (p.image) return <img src={p.image} alt={p.name} className={`h-full w-full object-cover ${className}`} />;
  return <ProductArt category={p.category} tint={p.tint} slug={p.slug} className={`h-full w-full ${artClassName} ${className}`} />;
}
