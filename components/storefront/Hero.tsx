"use client";
import { useId } from "react";
import { useStore } from "@/lib/store";

/** Five stars filled to `rating` (supports fractions, e.g. 4.9). */
function Stars({ rating }: { rating: number }) {
  const id = useId();
  const path = "M12 2.6l2.9 6.1 6.7.8-4.9 4.6 1.3 6.6L12 17.4 6 20.7l1.3-6.6L2.4 9.5l6.7-.8L12 2.6Z";
  return (
    <span className="flex gap-0.5" aria-hidden>
      {Array.from({ length: 5 }, (_, i) => {
        const fill = Math.max(0, Math.min(1, rating - i));
        return (
          <svg key={i} viewBox="0 0 24 24" className="size-[18px]">
            <defs><clipPath id={`${id}-${i}`}><rect x="0" y="0" width={24 * fill} height="24" /></clipPath></defs>
            <path d={path} fill="rgba(255,255,255,0.28)" />
            <path d={path} fill="#fbbc04" clipPath={`url(#${id}-${i})`} />
          </svg>
        );
      })}
    </span>
  );
}

export function Hero() {
  const { settings: s } = useStore();
  const rating = Math.max(0, Math.min(5, s.googleRating));
  const showRating = s.googleEnabled && rating > 0;
  const ratingText = rating.toLocaleString("es-UY", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const label = `${ratingText} de 5${s.googleReviews > 0 ? ` · ${s.googleReviews.toLocaleString("es-UY")} reseñas` : ""} en Google`;
  const rowClass = "mt-8 inline-flex items-center gap-3 text-[14px] font-medium text-white/90";
  const row = (
    <>
      <Stars rating={rating} />
      <span>{label}</span>
    </>
  );

  return (
    <section aria-label="Introducción" className="flex min-h-[50vh] w-full items-center bg-accent-hover text-white">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-20 sm:px-8 sm:py-28">
        {s.heroEyebrow.trim() && <p className="mb-5 text-[13px] font-semibold uppercase tracking-[0.14em] text-white/90">{s.heroEyebrow}</p>}
        <h1 className="display text-[40px] font-semibold leading-[1.05] tracking-[-0.02em] sm:text-[64px]">
          Objetos cotidianos,<br /> bien pensados.
        </h1>
        <p className="mt-6 max-w-md text-[17px] text-white/90 sm:text-[19px]">
          Audio, espacio de trabajo y hogar: esenciales hechos para durar.
        </p>
        {showRating && (s.googleUrl.trim()
          ? <a href={s.googleUrl.trim()} target="_blank" rel="noopener noreferrer" aria-label={`${label}. Abre en una pestaña nueva`} className={`${rowClass} underline-offset-4 hover:underline`}>{row}</a>
          : <p className={rowClass} aria-label={label}>{row}</p>)}
      </div>
    </section>
  );
}
