"use client";
import { useState } from "react";
import { useStore, DEFAULT_SETTINGS } from "@/lib/store";
import { resizeImage } from "@/lib/image";

const card = "rounded-2xl bg-white p-5 shadow-[0_0_0_1px_rgba(0,0,0,0.06)] sm:p-6";
const input = "mt-1.5 h-11 w-full rounded-xl border border-hairline bg-white px-3.5 text-[15px] outline-none focus:ring-2 focus:ring-accent";

export function ConfigPanel() {
  const { settings, updateSettings } = useStore();
  const [logoErr, setLogoErr] = useState("");
  const [showErr, setShowErr] = useState("");
  const upload = async (f: File | undefined, apply: (url: string) => void, setErr: (m: string) => void, max: number, jpeg = false) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) return setErr("Choose an image file (PNG, JPG, SVG or WebP).");
    if (f.size > 5 * 1024 * 1024) return setErr("Image must be under 5 MB.");
    try { apply(await resizeImage(f, max, jpeg)); setErr(""); } catch { setErr("Could not read that image."); }
  };
  const onLogo = (f?: File) => upload(f, (logo) => updateSettings({ logo }), setLogoErr, 256);
  const onShowcase = (f?: File) => upload(f, (showcaseImage) => updateSettings({ showcaseImage }), setShowErr, 900, true);
  return (
    <div className="mt-6 space-y-5">
      <section className={card} aria-labelledby="cfg-store">
        <h2 id="cfg-store" className="text-[17px] font-semibold">Store</h2>
        <p className="mt-1 text-[14px] text-muted">Shown in the storefront header and dashboard.</p>
        <div className="mt-5 flex items-center gap-4">
          <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-surface text-[12px] text-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {settings.logo ? <img src={settings.logo} alt="Store logo" className="size-full object-contain p-1.5" /> : "No logo"}
          </div>
          <div>
            <label htmlFor="cfg-logo" className="inline-flex h-10 cursor-pointer items-center rounded-full bg-surface px-4 text-[14px] font-medium hover:bg-black/5 focus-within:ring-2 focus-within:ring-accent">
              {settings.logo ? "Replace logo" : "Upload logo"}
              <input id="cfg-logo" type="file" accept="image/*" className="sr-only" onChange={(e) => { onLogo(e.target.files?.[0]); e.target.value = ""; }} />
            </label>
            {settings.logo && <button type="button" onClick={() => updateSettings({ logo: "" })} className="ml-3 text-[13px] text-accent hover:underline">Remove</button>}
            <p className="mt-1.5 text-[12px] text-muted" role={logoErr ? "alert" : undefined}>{logoErr ? <span className="text-danger">{logoErr}</span> : "PNG, JPG, SVG or WebP. Square works best."}</p>
          </div>
        </div>
        <label htmlFor="cfg-name" className="mt-5 block text-[13px] font-medium">Store name</label>
        <input id="cfg-name" value={settings.storeName} maxLength={24} onChange={(e) => updateSettings({ storeName: e.target.value })}
          onBlur={() => !settings.storeName.trim() && updateSettings({ storeName: DEFAULT_SETTINGS.storeName })} className={`${input} sm:max-w-sm`} />
        <label htmlFor="cfg-addr" className="mt-4 block text-[13px] font-medium">Store address</label>
        <textarea id="cfg-addr" rows={2} value={settings.address} autoComplete="street-address" placeholder="123 Main St, City, Country"
          onChange={(e) => updateSettings({ address: e.target.value })} className={`${input} h-auto py-2.5 sm:max-w-sm`} />
      </section>

      <section className={card} aria-labelledby="cfg-contact">
        <h2 id="cfg-contact" className="text-[17px] font-semibold">Contact</h2>
        <p className="mt-1 text-[14px] text-muted">Shown in the storefront footer. Leave a field empty to hide it.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cfg-email" className="block text-[13px] font-medium">Email</label>
            <input id="cfg-email" type="email" inputMode="email" value={settings.email} placeholder="hello@store.com" onChange={(e) => updateSettings({ email: e.target.value })} className={input} />
          </div>
          <div>
            <label htmlFor="cfg-phone" className="block text-[13px] font-medium">Phone</label>
            <input id="cfg-phone" type="tel" inputMode="tel" value={settings.phone} placeholder="+1 555 123 4567" onChange={(e) => updateSettings({ phone: e.target.value })} className={input} />
          </div>
          <div>
            <label htmlFor="cfg-wa" className="block text-[13px] font-medium">WhatsApp</label>
            <input id="cfg-wa" type="tel" inputMode="tel" value={settings.whatsapp} placeholder="+1 555 123 4567" onChange={(e) => updateSettings({ whatsapp: e.target.value })} className={input} />
          </div>
        </div>
      </section>

      <section className={card} aria-labelledby="cfg-show">
        <div className="flex items-center justify-between gap-4">
          <h2 id="cfg-show" className="text-[17px] font-semibold">Nosotros section</h2>
          <button type="button" role="switch" aria-checked={settings.showcaseEnabled} aria-labelledby="cfg-show"
            onClick={() => updateSettings({ showcaseEnabled: !settings.showcaseEnabled })}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${settings.showcaseEnabled ? "bg-accent" : "bg-black/15"}`}>
            <span className={`absolute left-0.5 top-0.5 size-6 rounded-full bg-white shadow-sm transition-transform ${settings.showcaseEnabled ? "translate-x-5" : ""}`} />
          </button>
        </div>
        <p className="mt-1 text-[14px] text-muted">Appears below the product grid. {settings.showcaseEnabled ? "Turn off to hide it." : "Currently hidden."}</p>
        <label htmlFor="cfg-sh" className="mt-5 block text-[13px] font-medium">Heading</label>
        <input id="cfg-sh" value={settings.showcaseHeading} maxLength={120} onChange={(e) => updateSettings({ showcaseHeading: e.target.value })} className={`${input} sm:max-w-md`} />
        <label htmlFor="cfg-st" className="mt-4 block text-[13px] font-medium">Text</label>
        <textarea id="cfg-st" rows={8} value={settings.showcaseText} maxLength={1500} onChange={(e) => updateSettings({ showcaseText: e.target.value })} className={`${input} h-auto py-2.5 sm:max-w-md`} />
        <div className="mt-4 flex items-center gap-4">
          <div className="grid h-20 w-28 shrink-0 place-items-center overflow-hidden rounded-xl bg-surface text-[12px] text-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {settings.showcaseImage ? <img src={settings.showcaseImage} alt="Nosotros image preview" className="size-full object-cover" /> : "No image"}
          </div>
          <div>
            <label htmlFor="cfg-si" className="inline-flex h-10 cursor-pointer items-center rounded-full bg-surface px-4 text-[14px] font-medium hover:bg-black/5 focus-within:ring-2 focus-within:ring-accent">
              {settings.showcaseImage ? "Replace image" : "Upload image"}
              <input id="cfg-si" type="file" accept="image/*" className="sr-only" onChange={(e) => { onShowcase(e.target.files?.[0]); e.target.value = ""; }} />
            </label>
            {settings.showcaseImage && <button type="button" onClick={() => updateSettings({ showcaseImage: "" })} className="ml-3 text-[13px] text-accent hover:underline">Remove</button>}
            <p className="mt-1.5 text-[12px]" role={showErr ? "alert" : undefined}>{showErr ? <span className="text-danger">{showErr}</span> : <span className="text-muted">Landscape or square, shown on the right.</span>}</p>
          </div>
        </div>
      </section>

      <section className={card} aria-labelledby="cfg-inv">
        <h2 id="cfg-inv" className="text-[17px] font-semibold">Inventory</h2>
        <p className="mt-1 text-[14px] text-muted">Controls the low-stock KPI and the “Only N left” badge on products.</p>
        <label htmlFor="cfg-low" className="mt-5 block text-[13px] font-medium">Low-stock threshold</label>
        <input id="cfg-low" type="number" inputMode="numeric" min={1} max={99} value={settings.lowStockThreshold}
          onChange={(e) => updateSettings({ lowStockThreshold: Math.min(99, Math.max(1, Number(e.target.value) || 1)) })} className={`${input} sm:max-w-[140px]`} />
        <div className="mt-5 flex items-center justify-between gap-4">
          <span id="cfg-badge-l" className="text-[14px]">Show low-stock badges on storefront</span>
          <button type="button" role="switch" aria-checked={settings.showLowStockBadge} aria-labelledby="cfg-badge-l"
            onClick={() => updateSettings({ showLowStockBadge: !settings.showLowStockBadge })}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${settings.showLowStockBadge ? "bg-accent" : "bg-black/15"}`}>
            <span className={`absolute left-0.5 top-0.5 size-6 rounded-full bg-white shadow-sm transition-transform ${settings.showLowStockBadge ? "translate-x-5" : ""}`} />
          </button>
        </div>
      </section>

      <button onClick={() => updateSettings(DEFAULT_SETTINGS)} className="text-[13px] text-accent hover:underline">Reset to defaults</button>
    </div>
  );
}
