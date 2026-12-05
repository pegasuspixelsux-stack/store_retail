"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { Chevron } from "@/components/ui/Icons";

// Two columns on desktop (text left, image right); a collapsible disclosure on tablet and mobile.
export function ShowcaseSection() {
  const { settings: s } = useStore();
  const [open, setOpen] = useState(false);
  const heading = s.showcaseHeading.trim(), text = s.showcaseText.trim();
  const image = s.showcaseImage || "/nosotros-sample.svg"; // placeholder until an image is uploaded
  if (!s.showcaseEnabled || (!heading && !text)) return null;

  const wrap = `grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none lg:grid-rows-[1fr] ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`;
  return (
    <section aria-label={heading || "Nosotros"} className="mb-4 w-full py-0 lg:mb-36 lg:bg-steel-50 lg:py-28">
      <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8">
      <div className="border-t border-hairline lg:grid lg:grid-cols-2 lg:items-center lg:gap-20 lg:border-0">
        <div>
          {heading && <h2 className="display hidden text-[40px] font-semibold leading-[1.1] tracking-tight lg:block">{heading}</h2>}
          {heading && (
            <h2 className="lg:hidden">
              <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="showcase-body"
                className="flex min-h-11 w-full items-center justify-between gap-4 py-2 text-left text-[16px] font-semibold">
                {heading}
                <Chevron className={`size-5 shrink-0 text-muted transition-transform duration-300 motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
              </button>
            </h2>
          )}
          {text && (
            <div id="showcase-body" className={wrap}>
              <div className="overflow-hidden">
                <p className="whitespace-pre-line pb-3 text-[14px] leading-relaxed text-muted lg:mt-6 lg:pb-0 lg:text-[19px]">{text}</p>
              </div>
            </div>
          )}
        </div>
        {(
          <div className={wrap}>
            <div className="overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image} alt="" className="mb-3 aspect-[16/9] w-full rounded-2xl object-cover lg:mb-0 lg:aspect-[4/3]" />
            </div>
          </div>
        )}
      </div>
      </div>
    </section>
  );
}
