import Link from "next/link";
import { Wordmark } from "./TopNav";

const cols = [
  { title: "Shop", links: ["Audio", "Workspace", "Accessories", "Home"] },
  { title: "Support", links: ["Shipping", "Returns", "Warranty", "Contact"] },
  { title: "Company", links: ["About", "Journal", "Careers", "Press"] },
  { title: "Legal", links: ["Privacy", "Terms", "Cookies"] },
];

export function Footer() {
  return (
    <footer className="border-t border-hairline bg-surface">
      <div className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
          <div className="col-span-2 md:col-span-1"><Wordmark /></div>
          {cols.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <h2 className="text-[12px] font-semibold uppercase tracking-wider text-ink">{c.title}</h2>
              <ul className="mt-3 space-y-2">
                {c.links.map((l) => (
                  <li key={l}><Link href="/" className="text-[14px] text-muted transition-colors hover:text-ink">{l}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-6 text-[12px] text-muted">
          <p>© 2026 Form. All rights reserved.</p>
          <Link href="/login" className="transition-colors hover:text-ink">Admin login</Link>
        </div>
      </div>
    </footer>
  );
}
