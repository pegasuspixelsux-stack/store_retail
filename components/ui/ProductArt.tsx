import type { Category } from "@/lib/products";

/** Abstract product silhouettes so the template needs no image assets. */
export function ProductArt({ category, tint, slug = "", className = "" }: { category: Category; tint: string; slug?: string; className?: string }) {
  const s = { fill: tint };
  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label={`Producto de ${category}`}>
      {category === "Audio" && slug === "pebble-speaker" && (<g {...s}><rect x="52" y="62" width="96" height="84" rx="42" /><circle cx="100" cy="104" r="22" fill="#eef2f6" /></g>)}
      {category === "Audio" && slug === "air-buds" && (<g {...s}><circle cx="78" cy="88" r="20" /><rect x="70" y="100" width="16" height="48" rx="8" /><circle cx="122" cy="88" r="20" /><rect x="114" y="100" width="16" height="48" rx="8" /></g>)}
      {category === "Audio" && slug !== "pebble-speaker" && slug !== "air-buds" && (<g {...s}><path d="M50 118v-22a50 50 0 0 1 100 0v22" fill="none" stroke={tint} strokeWidth="9" strokeLinecap="round" /><rect x="38" y="112" width="26" height="46" rx="13" /><rect x="136" y="112" width="26" height="46" rx="13" /></g>)}
      {category === "Workspace" && (<g {...s}><rect x="42" y="52" width="116" height="74" rx="8" /><rect x="94" y="126" width="12" height="26" /><rect x="68" y="150" width="64" height="8" rx="4" /></g>)}
      {category === "Accessories" && (<g {...s}><rect x="56" y="56" width="88" height="88" rx="22" /><circle cx="100" cy="100" r="16" fill="#eef2f6" /></g>)}
      {category === "Home" && (<g {...s}><path d="M82 48h36l-6 22c22 14 28 40 20 66-3 10-9 16-18 16H86c-9 0-15-6-18-16-8-26-2-52 20-66l-6-22Z" /></g>)}
    </svg>
  );
}
