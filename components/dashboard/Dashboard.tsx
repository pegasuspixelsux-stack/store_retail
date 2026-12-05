"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { money } from "@/lib/format";
import { Wordmark } from "@/components/storefront/TopNav";
import { CatalogManager } from "./CatalogManager";
import { OrdersTable } from "./OrdersTable";

type Tab = "overview" | "catalog" | "orders";
const TABS: { id: Tab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "catalog", label: "Catalog" },
  { id: "orders", label: "Orders" },
];

export function Dashboard() {
  const router = useRouter();
  const { ready, user, signOut, products, orders } = useStore();
  const [tab, setTab] = useState<Tab>("overview");

  useEffect(() => { if (ready && !user) router.replace("/login"); }, [ready, user, router]);

  const kpis = useMemo(() => {
    const revenue = orders.reduce((n, o) => n + o.total, 0);
    return [
      { label: "Total revenue", value: money(revenue) },
      { label: "Active products", value: String(products.filter((p) => p.stock > 0).length) },
      { label: "Orders today", value: String(orders.filter((o) => o.date === "Today").length) },
      { label: "Low stock", value: String(products.filter((p) => p.stock > 0 && p.stock <= 5).length) },
    ];
  }, [products, orders]);

  if (!ready || !user) return <div className="grid min-h-dvh place-items-center bg-surface text-[14px] text-muted" role="status">Loading…</div>;

  const link = (active: boolean) =>
    `flex h-10 items-center rounded-xl px-3 text-[14px] font-medium transition-colors ${active ? "bg-white text-ink shadow-[0_0_0_1px_rgba(0,0,0,0.06)]" : "text-muted hover:text-ink"}`;

  return (
    <div className="flex min-h-dvh flex-col bg-surface md:flex-row">
      <aside className="shrink-0 border-b border-hairline bg-canvas/80 p-4 md:sticky md:top-0 md:h-dvh md:w-60 md:border-b-0 md:border-r md:p-5">
        <div className="flex items-center justify-between md:block">
          <Wordmark />
          <Link href="/" className="text-[13px] text-accent md:hidden">View store</Link>
        </div>
        <nav aria-label="Dashboard" className="mt-4 flex gap-1 overflow-x-auto md:mt-8 md:flex-col">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} aria-current={tab === t.id ? "page" : undefined} className={`${link(tab === t.id)} whitespace-nowrap`}>{t.label}</button>
          ))}
        </nav>
        <div className="mt-6 hidden md:block">
          <Link href="/" className="flex h-10 items-center rounded-xl px-3 text-[14px] text-muted hover:text-ink">View store ↗</Link>
          <div className="mt-6 border-t border-hairline pt-4">
            <p className="truncate text-[14px] font-medium">{user.name}</p>
            <p className="truncate text-[12px] text-muted">{user.email}</p>
            <button onClick={() => { signOut(); router.replace("/login"); }} className="mt-3 text-[13px] text-accent hover:underline">Sign out</button>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-5 sm:p-8">
        <div className="mx-auto max-w-[1000px]">
          <h1 className="display text-[28px] font-semibold">{TABS.find((t) => t.id === tab)!.label}</h1>

          {tab === "overview" && (
            <>
              <dl className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
                {kpis.map((k) => (
                  <div key={k.label} className="rounded-2xl bg-white p-5 shadow-[0_0_0_1px_rgba(0,0,0,0.06)]">
                    <dt className="text-[13px] text-muted">{k.label}</dt>
                    <dd className="display mt-2 text-[28px] font-semibold tabular-nums">{k.value}</dd>
                  </div>
                ))}
              </dl>
              <h2 className="mb-3 mt-10 text-[17px] font-semibold">Recent orders</h2>
              <OrdersTable limit={4} />
            </>
          )}
          {tab === "catalog" && <CatalogManager />}
          {tab === "orders" && <div className="mt-6"><OrdersTable /></div>}
          <button onClick={() => { signOut(); router.replace("/login"); }} className="mt-10 text-[13px] text-accent hover:underline md:hidden">Sign out</button>
        </div>
      </main>
    </div>
  );
}
