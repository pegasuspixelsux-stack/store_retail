"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { Chevron } from "@/components/ui/Icons";

const field = "mt-1.5 w-full rounded-xl border border-hairline bg-white px-4 text-[16px] outline-none focus:ring-2 focus:ring-accent";

/** Collapsible below lg (top line only, no box); a plain labelled block on desktop. */
function Block({ id, title, open, onToggle, children, className = "", desktopLabel = true }: { id: string; title: string; open: boolean; onToggle: () => void; children: React.ReactNode; className?: string; desktopLabel?: boolean }) {
  return (
    <div className={`border-t border-hairline lg:border-0 ${className}`}>
      <h3 className="lg:hidden">
        <button type="button" onClick={onToggle} aria-expanded={open} aria-controls={id}
          className="flex min-h-11 w-full items-center justify-between gap-4 py-2 text-left text-[15px] font-semibold">
          {title}
          <Chevron className={`size-5 shrink-0 text-muted transition-transform duration-300 motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
        </button>
      </h3>
      {desktopLabel && <h3 className="mb-3 hidden text-[12px] font-semibold uppercase tracking-wider text-muted lg:block">{title}</h3>}
      <div id={id} className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none lg:grid-rows-[1fr] ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="overflow-hidden"><div className="pb-3 lg:pb-0">{children}</div></div>
      </div>
    </div>
  );
}

export function ContactSection() {
  const { settings: s } = useStore();
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [all, setAll] = useState(false);
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const toggle = (k: string) => setOpen((o) => ({ ...o, [k]: !o[k] }));

  const email = s.email.trim(), phone = s.phone.trim(), wa = s.whatsapp.replace(/\D/g, ""), address = s.address.trim(), hours = s.hours.trim();
  if (!s.contactEnabled || (!email && !phone && !wa && !address && !hours)) return null;

  const text = () => `${msg.trim()}${name.trim() ? `\n\n— ${name.trim()}` : ""}`;
  const send = (via: "email" | "wa") => {
    if (!msg.trim()) return setErr("Escribí un mensaje primero.");
    setErr("");
    if (via === "email") window.location.href = `mailto:${email}?subject=${encodeURIComponent(`Mensaje de ${name.trim() || "un cliente"}`)}&body=${encodeURIComponent(text())}`;
    else window.open(`https://wa.me/${wa}?text=${encodeURIComponent(text())}`, "_blank", "noopener,noreferrer");
  };
  const link = "text-[16px] font-medium hover:text-accent-ink";
  const hasInfo = email || phone || wa;
  const canSend = !!(email || wa);

  return (
    <section id="contacto" aria-label="Contacto" className="mx-auto w-full max-w-[1280px] scroll-mt-20 px-5 pb-4 sm:px-8 lg:pb-36">
      <div className="border-t border-hairline lg:border-0">
      <h2 className="lg:hidden">
        <button type="button" onClick={() => setAll((o) => !o)} aria-expanded={all} aria-controls="contact-body"
          className="flex min-h-11 w-full items-center justify-between gap-4 py-2 text-left text-[16px] font-semibold">
          Contacto
          <Chevron className={`size-5 shrink-0 text-muted transition-transform duration-300 motion-reduce:transition-none ${all ? "rotate-180" : ""}`} />
        </button>
      </h2>
      <div id="contact-body" className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none lg:grid-rows-[1fr] ${all ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
      <div className="overflow-hidden">
      <div className={`lg:grid lg:gap-20 ${canSend ? "lg:grid-cols-2" : ""}`}>
        <div>
          <h2 className="hidden display text-[40px] font-semibold leading-tight tracking-tight text-balance lg:block">Contacto</h2>
          <p className="mb-2 mt-0 max-w-[30ch] text-balance text-[15px] leading-relaxed text-muted sm:max-w-[34ch] sm:text-[17px] lg:mb-10">¿Dudas sobre un pedido o un producto? Respondemos en un día hábil.</p>
          <div className="lg:space-y-10">
          {address && <Block id="ct-loc" title="Ubicación" open={!!open.loc} onToggle={() => toggle("loc")}><p className="whitespace-pre-line text-[16px]">{address}</p></Block>}
          {hours && <Block id="ct-hrs" title="Horario" open={!!open.hrs} onToggle={() => toggle("hrs")}><p className="whitespace-pre-line text-[16px] tabular-nums">{hours}</p></Block>}
          {hasInfo && (
            <Block id="ct-info" title="Datos de contacto" open={!!open.info} onToggle={() => toggle("info")}>
              <ul className="space-y-2">
                {email && <li><a href={`mailto:${email}`} className={link}>{email}</a></li>}
                {phone && <li><a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className={link}>{phone}</a></li>}
                {wa && <li><a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className={link}>WhatsApp: {s.whatsapp}</a></li>}
              </ul>
            </Block>
          )}
          </div>
        </div>

        {canSend && (
          <div>
          <h2 id="contact-form-h" className="hidden display text-[28px] font-semibold leading-tight tracking-tight text-balance sm:text-[34px] lg:text-[40px] lg:mb-10 lg:block">Envianos un mensaje</h2>
          <Block id="ct-form" title="Envianos un mensaje" desktopLabel={false} open={!!open.form} onToggle={() => toggle("form")} className="lg:rounded-2xl lg:bg-white lg:p-8 lg:shadow-[0_0_0_1px_rgba(0,0,0,0.06)] xl:p-8">
            <form onSubmit={(e) => e.preventDefault()} noValidate aria-label="Envianos un mensaje">
              <label htmlFor="ct-name" className="text-[13px] font-medium">Nombre</label>
              <input id="ct-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={`${field} h-12`} />
              <label htmlFor="ct-msg" className="mt-4 block text-[13px] font-medium">Mensaje</label>
              <textarea id="ct-msg" rows={4} value={msg} onChange={(e) => { setMsg(e.target.value); setErr(""); }} aria-invalid={!!err} aria-describedby={err ? "ct-err" : undefined} className={`${field} py-3`} />
              {err && <p id="ct-err" role="alert" className="mt-1.5 text-[13px] text-danger">{err}</p>}
              <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                {email && <button type="button" onClick={() => send("email")} className="h-12 flex-1 rounded-full bg-accent text-[15px] font-medium text-white transition-[background-color,transform] hover:bg-accent-hover active:scale-[0.98]">Enviar por email</button>}
                {wa && <button type="button" onClick={() => send("wa")} className="h-12 flex-1 rounded-full bg-surface text-[15px] font-medium transition-[background-color,transform] hover:bg-black/5 active:scale-[0.98]">Enviar por WhatsApp</button>}
              </div>
              <p className="mt-3 text-[12px] text-muted">Abre tu app de email o WhatsApp con el mensaje listo para enviar.</p>
            </form>
          </Block>
          </div>
        )}
      </div>
      </div>
      </div>
      </div>
    </section>
  );
}
