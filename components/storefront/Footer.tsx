"use client";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { Wordmark } from "./TopNav";

const cols = [
  { title: "Tienda", links: ["Audio", "Espacio de trabajo", "Accesorios", "Hogar"] },
  { title: "Ayuda", links: ["Envíos", "Devoluciones", "Garantía", "Preguntas frecuentes", "Contacto"] },
  { title: "Empresa", links: ["Nosotros", "Blog", "Trabajá con nosotros", "Prensa"] },
  { title: "Legal", links: ["Privacidad", "Términos", "Cookies"] },
];

export function Footer() {
  const { settings: s } = useStore();
  const digits = (v: string) => v.replace(/\D/g, "");
  return (
    <footer className="border-t border-hairline bg-surface">
      <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-5">
          <div className="col-span-2 md:col-span-1">
            <Wordmark />
            <address className="mt-3 space-y-1 text-[14px] not-italic text-muted">
              {s.address && <p className="whitespace-pre-line">{s.address}</p>}
              {s.email && <p><a href={`mailto:${s.email}`} className="hover:text-ink">{s.email}</a></p>}
              {s.phone && <p><a href={`tel:${s.phone.replace(/[^\d+]/g, "")}`} className="hover:text-ink">{s.phone}</a></p>}
              {s.whatsapp && digits(s.whatsapp) && <p><a href={`https://wa.me/${digits(s.whatsapp)}`} target="_blank" rel="noopener noreferrer" className="hover:text-ink">WhatsApp: {s.whatsapp}</a></p>}
            </address>
          </div>
          {cols.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <h2 className="text-[12px] font-semibold uppercase tracking-wider text-ink">{c.title}</h2>
              <ul className="mt-3 space-y-2">
                {c.links.map((l) => (
                  <li key={l}><Link href={l === "Preguntas frecuentes" ? "/#faq" : l === "Contacto" ? "/#contacto" : "/"} className="text-[14px] text-muted transition-colors hover:text-ink">{l}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-16 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-8 text-[12px] text-muted">
          <p>© 2026 {s.storeName}. Todos los derechos reservados.</p>
          <Link href="/login" className="transition-colors hover:text-ink">Acceso administrador</Link>
        </div>
      </div>
    </footer>
  );
}
