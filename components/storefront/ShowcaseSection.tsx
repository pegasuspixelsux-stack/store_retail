"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { Chevron } from "@/components/ui/Icons";

// Two columns on desktop (text left, image right); a collapsible disclosure on tablet and mobile.
export function ShowcaseSection() {
  const { settings: s } = useStore();
  const [open, setOpen] = useState(false);
  const heading = s.showcaseHeading.trim(), text = s.showcaseText.trim();
  if (!s.showcaseEnabled || (!heading && !text && !s.showcaseImage)) return null;

  const wrap = `grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none lg:grid-rows-[1fr] ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`;
  return (
    <section aria-label={heading || "Nosotros"} className="mx-auto w-full max-w-[1280px] px-2 pb-16 sm:px-2.5 lg:pb-24">
      <div className={`rounded-3xl bg-surface px-5 lg:grid lg:items-center lg:gap-12 lg:px-14 lg:py-14 ${s.showcaseImage ? "lg:grid-cols-2" : ""}`}>
        <div>
          {heading && <h2 className="display hidden text-[40px] font-semibold leading-[1.1] tracking-tight lg:block">{heading}</h2>}
          {heading && (
            <h2 className="lg:hidden">
              <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="showcase-body"
                className="flex min-h-14 w-full items-center justify-between gap-4 py-4 text-left text-[18px] font-semibold">
                {heading}
                <Chevron className={`size-5 shrink-0 text-muted transition-transform duration-300 motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
              </button>
            </h2>
          )}
          {text && (
            <div id="showcase-body" className={wrap}>
              <div className="overflow-hidden">
                <p className="whitespace-pre-line pb-5 text-[16px] leading-relaxed text-muted lg:mt-5 lg:pb-0 lg:text-[18px]">{text}</p>
              </div>
            </div>
          )}
        </div>
        {s.showcaseImage && (
          <div className={wrap}>
            <div className="overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.showcaseImage} alt="" className="mb-5 aspect-[4/3] w-full rounded-2xl object-cover lg:mb-0" />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
