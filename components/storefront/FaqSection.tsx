"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { Chevron } from "@/components/ui/Icons";

/** The whole section collapses on tablet/mobile (heading is the toggle); questions are always shown in full. */
export function FaqSection() {
  const { settings: s } = useStore();
  const [open, setOpen] = useState(false);
  const [openQ, setOpenQ] = useState<string | null>(null);
  const items = s.faqs.filter((f) => f.q.trim() && f.a.trim());
  if (!s.faqEnabled || !items.length) return null;

  const h = "display text-[28px] font-semibold leading-tight tracking-tight text-balance sm:text-[34px] lg:text-[40px]";
  return (
    <section id="faq" aria-label="Preguntas frecuentes" className="mx-auto w-full max-w-[1280px] scroll-mt-20 px-5 pb-4 sm:px-8 lg:pb-36">
      <div className="border-t border-hairline lg:grid lg:grid-cols-[1fr_1.6fr] lg:gap-20 lg:border-0">
        <div>
          <h2 className="lg:hidden">
            <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="faq-body"
              className="flex min-h-11 w-full items-center justify-between gap-4 py-2 text-left text-[16px] font-semibold">
              Preguntas frecuentes
              <Chevron className={`size-5 shrink-0 text-muted transition-transform duration-300 motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
            </button>
          </h2>
          <div className="hidden lg:block">
            <h2 className={h}>Preguntas frecuentes</h2>
            <p className="mt-3 text-[17px] text-muted">Respuestas rápidas a lo que más nos preguntan.</p>
          </div>
        </div>

        <div id="faq-body" className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none lg:grid-rows-[1fr] ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
          <div className="overflow-hidden">
            <ul className="pb-2 lg:pb-0">
              {items.map((f) => {
                const isOpen = openQ === f.id;
                return (
                  <li key={f.id} className="border-t border-hairline first:border-t-0 lg:first:border-t">
                    <h3>
                      <button type="button" onClick={() => setOpenQ(isOpen ? null : f.id)} aria-expanded={isOpen} aria-controls={`faq-${f.id}`}
                        className="flex min-h-11 w-full items-center justify-between gap-4 py-2 text-left text-[14px] font-semibold sm:min-h-12 sm:py-3 sm:text-[17px]">
                        {f.q}
                        <Chevron className={`size-5 shrink-0 text-muted transition-transform duration-300 motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`} />
                      </button>
                    </h3>
                    <div id={`faq-${f.id}`} role="region" aria-label={f.q}
                      className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                      <div className="overflow-hidden"><p className="whitespace-pre-line pb-3 text-[14px] leading-relaxed text-muted sm:text-[16px]">{f.a}</p></div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
