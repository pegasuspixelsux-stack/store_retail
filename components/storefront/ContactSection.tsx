"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { Chevron } from "@/components/ui/Icons";

const field = "mt-1.5 w-full rounded-xl border border-hairline bg-white px-4 text-[16px] outline-none focus:ring-2 focus:ring-accent";

/** Labelled block with a top line below lg. Always open; only the whole section collapses on mobile. */
function Block({ id, title, children, className = "", desktopLabel = true }: { id: string; title: string; children: React.ReactNode; className?: string; desktopLabel?: boolean }) {
  return (
    <div className={`border-t border-hairline px-3 pt-5 lg:border-0 lg:px-0 lg:pt-0 ${className}`}>
      <h3 className={`mb-2 text-[12px] font-semibold uppercase tracking-wider text-muted lg:mb-3 ${desktopLabel ? "" : "lg:hidden"}`}>{title}</h3>
      <div id={id} className="pb-5 lg:pb-0">{children}</div>
    </div>
  );
}

export function ContactSection() {
  const { settings: s } = useStore();
  const [all, setAll] = useState(false);
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const email = s.email.trim(), phone = s.phone.trim(), wa = s.whatsapp.replace(/\D/g, ""), address = s.address.trim(), hours = s.hours.trim();
  if (!s.contactEnabled || (!email && !phone && !wa && !address && !hours)) return null;

  const text = () => `${msg.trim()}${name.trim() ? `\n\n— ${name.trim()}` : ""}`;
  const send = (via: "email" | "wa") => {
    if (!msg.trim()) return setErr("Escribí un mensaje primero.");
    setErr("");
    if (via === "email") window.location.href = `mailto:${email}?subject=${encodeURIComponent(`Mensaje de ${name.trim() || "un cliente"}`)}&body=${encodeURIComponent(text())}`;
    else window.open(`https://wa.me/${wa}?text=${encodeURIComponent(text())}`, "_blank", "noopener,noreferrer");
  };
  const link = "flex min-h-12 items-center text-[16px] font-medium hover:text-accent-ink lg:inline lg:min-h-0";
  const hasInfo = email || phone || wa;
  const canSend = !!(email || wa);

  return (
    <section id="contacto" aria-label="Contacto" className="mx-auto w-full max-w-[1440px] scroll-mt-20 px-5 pb-4 sm:px-8 lg:pb-36">
      <div className="border-t border-hairline lg:border-0">
      <h2 className="lg:hidden">
        <button type="button" onClick={() => setAll((o) => !o)} aria-expanded={all} aria-controls="contact-body"
          className="flex min-h-12 w-full items-center justify-between gap-4 px-3 py-3 text-left text-[16px] font-semibold lg:min-h-0 lg:px-0">
          Contacto
          <Chevron className={`size-5 shrink-0 text-muted transition-transform duration-300 motion-reduce:transition-none ${all ? "rotate-180" : ""}`} />
        </button>
      </h2>
      <div id="contact-body" className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none lg:grid-rows-[1fr] ${all ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
      <div className="overflow-hidden">
      <div className={`lg:grid lg:gap-20 ${canSend ? "lg:grid-cols-2" : ""}`}>
        <div>
          <h2 className="hidden display text-[40px] font-semibold leading-tight tracking-tight text-balance lg:block">Contacto</h2>
          <p className="mb-4 mt-0 max-w-[30ch] px-3 lg:px-0 text-balance text-[15px] leading-relaxed text-muted sm:max-w-[34ch] sm:text-[17px] lg:mb-10">¿Dudas sobre un pedido o un producto? Respondemos en un día hábil.</p>
          <div className="lg:space-y-10">
          {address && <Block id="ct-loc" title="Ubicación"><p className="whitespace-pre-line text-[16px]">{address}</p></Block>}
          {hours && <Block id="ct-hrs" title="Horario"><p className="whitespace-pre-line text-[16px] tabular-nums">{hours}</p></Block>}
          {hasInfo && (
            <Block id="ct-info" title="Datos de contacto">
              <ul className="lg:space-y-2">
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
          <Block id="ct-form" title="Envianos un mensaje" desktopLabel={false} className="lg:rounded-2xl lg:bg-white lg:p-8 lg:shadow-[0_0_0_1px_rgba(0,0,0,0.06)] xl:p-8">
            <form onSubmit={(e) => e.preventDefault()} noValidate aria-label="Envianos un mensaje">
              <label htmlFor="ct-name" className="text-[13px] font-medium">Nombre</label>
              <input id="ct-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={`${field} h-12`} />
              <label htmlFor="ct-msg" className="mt-4 block text-[13px] font-medium">Mensaje</label>
              <textarea id="ct-msg" rows={4} value={msg} onChange={(e) => { setMsg(e.target.value); setErr(""); }} aria-invalid={!!err} aria-describedby={err ? "ct-err" : undefined} className={`${field} py-3`} />
              {err && <p id="ct-err" role="alert" className="mt-1.5 text-[13px] text-danger">{err}</p>}
              <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                {email && <button type="button" onClick={() => send("email")} className="h-12 w-full shrink-0 rounded-full sm:flex-1 bg-accent text-[15px] font-medium text-white transition-[background-color,transform] hover:bg-accent-hover active:scale-[0.98]">Enviar por email</button>}
                {wa && <button type="button" onClick={() => send("wa")} className="h-12 w-full shrink-0 rounded-full sm:flex-1 bg-surface text-[15px] font-medium transition-[background-color,transform] hover:bg-black/5 active:scale-[0.98]">Enviar por WhatsApp</button>}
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
