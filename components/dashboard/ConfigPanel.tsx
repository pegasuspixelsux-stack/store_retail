"use client";
import { useState } from "react";
import { useStore, DEFAULT_SETTINGS } from "@/lib/store";
import { resizeImage } from "@/lib/image";

function Switch({ on, label, onChange }: { on: boolean; label: string; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${on ? "bg-accent" : "bg-black/15"}`}>
      <span className={`absolute left-0.5 top-0.5 size-6 rounded-full bg-white shadow-sm transition-transform ${on ? "translate-x-5" : ""}`} />
    </button>
  );
}

const card = "rounded-2xl bg-white p-5 shadow-[0_0_0_1px_rgba(0,0,0,0.06)] sm:p-6";
const input = "mt-1.5 h-11 w-full rounded-xl border border-hairline bg-white px-3.5 text-[15px] outline-none focus:ring-2 focus:ring-accent";

export function ConfigPanel() {
  const { settings, updateSettings } = useStore();
  const [logoErr, setLogoErr] = useState("");
  const setFaq = (id: string, patch: Partial<{ q: string; a: string }>) => updateSettings({ faqs: settings.faqs.map((f) => (f.id === id ? { ...f, ...patch } : f)) });
  const [showErr, setShowErr] = useState("");
  const upload = async (f: File | undefined, apply: (url: string) => void, setErr: (m: string) => void, max: number, jpeg = false) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) return setErr("Elegí un archivo de imagen (PNG, JPG, SVG o WebP).");
    if (f.size > 5 * 1024 * 1024) return setErr("La imagen debe pesar menos de 5 MB.");
    try { apply(await resizeImage(f, max, jpeg)); setErr(""); } catch { setErr("No se pudo leer esa imagen."); }
  };
  const onLogo = (f?: File) => upload(f, (logo) => updateSettings({ logo }), setLogoErr, 256);
  const onShowcase = (f?: File) => upload(f, (showcaseImage) => updateSettings({ showcaseImage }), setShowErr, 900, true);
  return (
    <div className="mt-6 space-y-5">
      <section className={card} aria-labelledby="cfg-store">
        <h2 id="cfg-store" className="text-[17px] font-semibold">Tienda</h2>
        <p className="mt-1 text-[14px] text-muted">Se muestra en el encabezado de la tienda y en el panel.</p>
        <div className="mt-5 flex items-center gap-4">
          <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-surface text-[12px] text-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {settings.logo ? <img src={settings.logo} alt="Logo de la tienda" className="size-full object-contain p-1.5" /> : "Sin logo"}
          </div>
          <div>
            <label htmlFor="cfg-logo" className="inline-flex h-10 cursor-pointer items-center rounded-full bg-surface px-4 text-[14px] font-medium hover:bg-black/5 focus-within:ring-2 focus-within:ring-accent">
              {settings.logo ? "Reemplazar logo" : "Subir logo"}
              <input id="cfg-logo" type="file" accept="image/*" className="sr-only" onChange={(e) => { onLogo(e.target.files?.[0]); e.target.value = ""; }} />
            </label>
            {settings.logo && <button type="button" onClick={() => updateSettings({ logo: "" })} className="ml-3 text-[13px] text-accent-ink hover:underline">Quitar</button>}
            <p className="mt-1.5 text-[12px] text-muted" role={logoErr ? "alert" : undefined}>{logoErr ? <span className="text-danger">{logoErr}</span> : "PNG, JPG, SVG o WebP. Mejor si es cuadrado."}</p>
          </div>
        </div>
        <label htmlFor="cfg-name" className="mt-5 block text-[13px] font-medium">Nombre de la tienda</label>
        <input id="cfg-name" value={settings.storeName} maxLength={24} onChange={(e) => updateSettings({ storeName: e.target.value })}
          onBlur={() => !settings.storeName.trim() && updateSettings({ storeName: DEFAULT_SETTINGS.storeName })} className={`${input} sm:max-w-sm`} />
        <label htmlFor="cfg-addr" className="mt-4 block text-[13px] font-medium">Dirección de la tienda</label>
        <textarea id="cfg-addr" rows={2} value={settings.address} autoComplete="street-address" placeholder="Av. 18 de Julio 1234, Montevideo"
          onChange={(e) => updateSettings({ address: e.target.value })} className={`${input} h-auto py-2.5 sm:max-w-sm`} />
      </section>

      <section className={card} aria-labelledby="cfg-hero">
        <h2 id="cfg-hero" className="text-[17px] font-semibold">Portada</h2>
        <p className="mt-1 text-[14px] text-muted">Texto pequeño sobre el título y puntuación de Google debajo.</p>
        <label htmlFor="cfg-eyebrow" className="mt-5 block text-[13px] font-medium">Texto superior (eyebrow)</label>
        <input id="cfg-eyebrow" value={settings.heroEyebrow} maxLength={40} placeholder="Nueva colección" onChange={(e) => updateSettings({ heroEyebrow: e.target.value })} className={`${input} sm:max-w-sm`} />
        <div className="mt-6 flex items-center justify-between gap-4">
          <span id="cfg-g-l" className="text-[14px] font-medium">Mostrar estrellas de Google</span>
          <Switch on={settings.googleEnabled} label="Mostrar estrellas de Google" onChange={(v) => updateSettings({ googleEnabled: v })} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="cfg-g-r" className="block text-[13px] font-medium">Puntuación (0–5)</label>
            <input id="cfg-g-r" type="number" inputMode="decimal" min={0} max={5} step={0.1} value={settings.googleRating}
              onChange={(e) => updateSettings({ googleRating: Math.min(5, Math.max(0, Number(e.target.value) || 0)) })} className={input} />
          </div>
          <div>
            <label htmlFor="cfg-g-n" className="block text-[13px] font-medium">Cantidad de reseñas</label>
            <input id="cfg-g-n" type="number" inputMode="numeric" min={0} step={1} value={settings.googleReviews}
              onChange={(e) => updateSettings({ googleReviews: Math.max(0, Math.round(Number(e.target.value) || 0)) })} className={input} />
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="cfg-g-u" className="block text-[13px] font-medium">Enlace a tus reseñas de Google (opcional)</label>
            <input id="cfg-g-u" type="url" inputMode="url" value={settings.googleUrl} placeholder="https://g.page/..." onChange={(e) => updateSettings({ googleUrl: e.target.value })} className={`${input} sm:max-w-md`} />
          </div>
        </div>
        <p className="mt-3 text-[12px] text-muted">Cargá la puntuación y la cantidad reales de tu ficha de Google: los valores iniciales son de ejemplo.</p>
      </section>

      <section className={card} aria-labelledby="cfg-contact">
        <div className="flex items-center justify-between gap-4">
          <h2 id="cfg-contact" className="text-[17px] font-semibold">Contacto</h2>
          <Switch on={settings.contactEnabled} label="Mostrar la sección Contacto en la tienda" onChange={(v) => updateSettings({ contactEnabled: v })} />
        </div>
        <p className="mt-1 text-[14px] text-muted">Se muestra en el pie de página y en la sección “Contacto” de la tienda (si está activada y hay al menos un dato). Dejá un campo vacío para ocultarlo.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cfg-email" className="block text-[13px] font-medium">Email</label>
            <input id="cfg-email" type="email" inputMode="email" value={settings.email} placeholder="hola@mitienda.com" onChange={(e) => updateSettings({ email: e.target.value })} className={input} />
          </div>
          <div>
            <label htmlFor="cfg-phone" className="block text-[13px] font-medium">Teléfono</label>
            <input id="cfg-phone" type="tel" inputMode="tel" value={settings.phone} placeholder="+598 99 123 456" onChange={(e) => updateSettings({ phone: e.target.value })} className={input} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="cfg-hours" className="block text-[13px] font-medium">Horario de atención</label>
            <textarea id="cfg-hours" rows={3} value={settings.hours} placeholder="Lun–Vie 9:00–18:00" onChange={(e) => updateSettings({ hours: e.target.value })} className={`${input} h-auto py-2.5 sm:max-w-sm`} />
          </div>
          <div>
            <label htmlFor="cfg-wa" className="block text-[13px] font-medium">WhatsApp</label>
            <input id="cfg-wa" type="tel" inputMode="tel" value={settings.whatsapp} placeholder="+598 99 123 456" onChange={(e) => updateSettings({ whatsapp: e.target.value })} className={input} />
          </div>
        </div>
      </section>

      <section className={card} aria-labelledby="cfg-show">
        <div className="flex items-center justify-between gap-4">
          <h2 id="cfg-show" className="text-[17px] font-semibold">Sección Nosotros</h2>
          <button type="button" role="switch" aria-checked={settings.showcaseEnabled} aria-labelledby="cfg-show"
            onClick={() => updateSettings({ showcaseEnabled: !settings.showcaseEnabled })}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${settings.showcaseEnabled ? "bg-accent" : "bg-black/15"}`}>
            <span className={`absolute left-0.5 top-0.5 size-6 rounded-full bg-white shadow-sm transition-transform ${settings.showcaseEnabled ? "translate-x-5" : ""}`} />
          </button>
        </div>
        <p className="mt-1 text-[14px] text-muted">Aparece debajo de la grilla de productos; se muestra una imagen de ejemplo hasta que subas una. {settings.showcaseEnabled ? "Desactivala para ocultarla." : "Actualmente oculta."}</p>
        <label htmlFor="cfg-sh" className="mt-5 block text-[13px] font-medium">Título</label>
        <input id="cfg-sh" value={settings.showcaseHeading} maxLength={120} onChange={(e) => updateSettings({ showcaseHeading: e.target.value })} className={`${input} sm:max-w-md`} />
        <label htmlFor="cfg-st" className="mt-4 block text-[13px] font-medium">Texto</label>
        <textarea id="cfg-st" rows={8} value={settings.showcaseText} maxLength={1500} onChange={(e) => updateSettings({ showcaseText: e.target.value })} className={`${input} h-auto py-2.5 sm:max-w-md`} />
        <div className="mt-4 flex items-center gap-4">
          <div className="grid h-20 w-28 shrink-0 place-items-center overflow-hidden rounded-xl bg-surface text-[12px] text-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {settings.showcaseImage ? <img src={settings.showcaseImage} alt="Vista previa de la imagen de Nosotros" className="size-full object-cover" /> : "Sin imagen"}
          </div>
          <div>
            <label htmlFor="cfg-si" className="inline-flex h-10 cursor-pointer items-center rounded-full bg-surface px-4 text-[14px] font-medium hover:bg-black/5 focus-within:ring-2 focus-within:ring-accent">
              {settings.showcaseImage ? "Reemplazar imagen" : "Subir imagen"}
              <input id="cfg-si" type="file" accept="image/*" className="sr-only" onChange={(e) => { onShowcase(e.target.files?.[0]); e.target.value = ""; }} />
            </label>
            {settings.showcaseImage && <button type="button" onClick={() => updateSettings({ showcaseImage: "" })} className="ml-3 text-[13px] text-accent-ink hover:underline">Quitar</button>}
            <p className="mt-1.5 text-[12px]" role={showErr ? "alert" : undefined}>{showErr ? <span className="text-danger">{showErr}</span> : <span className="text-muted">Horizontal o cuadrada, se muestra a la derecha.</span>}</p>
          </div>
        </div>
      </section>

      <section className={card} aria-labelledby="cfg-faq">
        <div className="flex items-center justify-between gap-4">
          <h2 id="cfg-faq" className="text-[17px] font-semibold">Preguntas frecuentes</h2>
          <Switch on={settings.faqEnabled} label="Mostrar las preguntas frecuentes en la tienda" onChange={(v) => updateSettings({ faqEnabled: v })} />
        </div>
        <p className="mt-1 text-[14px] text-muted">Preguntas y respuestas debajo de la sección Nosotros. Las que tengan la pregunta o la respuesta vacía se ocultan.</p>
        <ul className="mt-5 space-y-4">
          {settings.faqs.map((f, i) => (
            <li key={f.id} className="rounded-xl border border-hairline p-4">
              <label htmlFor={`faq-q-${f.id}`} className="text-[13px] font-medium">Pregunta {i + 1}</label>
              <input id={`faq-q-${f.id}`} value={f.q} maxLength={160} onChange={(e) => setFaq(f.id, { q: e.target.value })} className={input} />
              <label htmlFor={`faq-a-${f.id}`} className="mt-3 block text-[13px] font-medium">Respuesta</label>
              <textarea id={`faq-a-${f.id}`} rows={3} value={f.a} maxLength={800} onChange={(e) => setFaq(f.id, { a: e.target.value })} className={`${input} h-auto py-2.5`} />
              <button type="button" onClick={() => updateSettings({ faqs: settings.faqs.filter((x) => x.id !== f.id) })} className="mt-2 text-[13px] text-danger hover:underline">Quitar pregunta {i + 1}</button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => updateSettings({ faqs: [...settings.faqs, { id: `q${Date.now().toString(36)}`, q: "", a: "" }] })}
          className="mt-4 h-10 rounded-full bg-surface px-4 text-[14px] font-medium hover:bg-black/5">Agregar pregunta</button>
      </section>

      <section className={card} aria-labelledby="cfg-inv">
        <h2 id="cfg-inv" className="text-[17px] font-semibold">Inventario</h2>
        <p className="mt-1 text-[14px] text-muted">Controla el indicador de stock bajo y la etiqueta “Quedan N” en los productos.</p>
        <label htmlFor="cfg-low" className="mt-5 block text-[13px] font-medium">Umbral de stock bajo</label>
        <input id="cfg-low" type="number" inputMode="numeric" min={1} max={99} value={settings.lowStockThreshold}
          onChange={(e) => updateSettings({ lowStockThreshold: Math.min(99, Math.max(1, Number(e.target.value) || 1)) })} className={`${input} sm:max-w-[140px]`} />
        <div className="mt-5 flex items-center justify-between gap-4">
          <span id="cfg-badge-l" className="text-[14px]">Mostrar etiquetas de stock bajo en la tienda</span>
          <button type="button" role="switch" aria-checked={settings.showLowStockBadge} aria-labelledby="cfg-badge-l"
            onClick={() => updateSettings({ showLowStockBadge: !settings.showLowStockBadge })}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${settings.showLowStockBadge ? "bg-accent" : "bg-black/15"}`}>
            <span className={`absolute left-0.5 top-0.5 size-6 rounded-full bg-white shadow-sm transition-transform ${settings.showLowStockBadge ? "translate-x-5" : ""}`} />
          </button>
        </div>
      </section>

      <button onClick={() => updateSettings(DEFAULT_SETTINGS)} className="text-[13px] text-accent-ink hover:underline">Restablecer valores</button>
    </div>
  );
}
