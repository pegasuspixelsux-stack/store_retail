"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { money } from "@/lib/format";
import { Wordmark } from "@/components/storefront/TopNav";
import { Box, Gear, Overview, PanelLeft, Receipt, SignOut, Storefront, Users } from "@/components/ui/Icons";
import { CatalogManager } from "./CatalogManager";
import { OrdersTable } from "./OrdersTable";
import { ConfigPanel } from "./ConfigPanel";
import { UsersPanel } from "./UsersPanel";
import { tabsFor, roleLabel, type Tab } from "@/lib/auth";

const TABS: { id: Tab; label: string; Icon: (p: { className?: string }) => React.ReactElement }[] = [
  { id: "overview", label: "Overview", Icon: Overview },
  { id: "catalog", label: "Catalog", Icon: Box },
  { id: "orders", label: "Orders", Icon: Receipt },
  { id: "users", label: "Users", Icon: Users },
  { id: "config", label: "Config", Icon: Gear },
];

export function Dashboard() {
  const router = useRouter();
  const { ready, user, signOut, products, orders, settings } = useStore();
  const [picked, setPicked] = useState<Tab | null>(null);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => { if (ready && !user) router.replace("/login"); }, [ready, user, router]);

  const kpis = useMemo(() => {
    const revenue = orders.reduce((n, o) => n + o.total, 0);
    return [
      { label: "Total revenue", value: money(revenue) },
      { label: "Active products", value: String(products.filter((p) => p.stock > 0).length) },
      { label: "Orders today", value: String(orders.filter((o) => o.date === "Today").length) },
      { label: "Low stock", value: String(products.filter((p) => p.stock > 0 && p.stock <= settings.lowStockThreshold).length) },
    ];
  }, [products, orders, settings.lowStockThreshold]);

  const allowed = user ? tabsFor(user.role) : [];
  const tab: Tab = picked && allowed.includes(picked) ? picked : allowed[0] ?? "orders";
  const setTab = setPicked;

  if (!ready || !user) return <div className="grid min-h-dvh place-items-center bg-surface text-[14px] text-muted" role="status">Loading…</div>;

  const link = (active: boolean) =>
    `flex h-10 items-center gap-3 rounded-xl px-3 text-[14px] font-medium transition-colors ${collapsed ? "md:justify-center md:px-0" : ""} ${active ? "bg-white/15 text-white" : "text-white/65 hover:bg-white/10 hover:text-white"}`;
  const label = collapsed ? "md:sr-only" : "";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const today = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
  const out = () => { signOut(); router.replace("/login"); };

  return (
    <div className="flex min-h-dvh flex-col bg-surface md:flex-row">
      <aside className={`shrink-0 bg-[#0b1d3a] p-4 text-white transition-[width] duration-200 ease-out motion-reduce:transition-none md:sticky md:top-0 md:flex md:h-dvh md:flex-col md:p-5 ${collapsed ? "md:w-[72px] md:px-3" : "md:w-60"}`}>
        <div className={`flex items-center justify-between ${collapsed ? "md:flex-col md:gap-3" : ""}`}>
          {collapsed ? <><span className="hidden md:block"><Wordmark className="text-white" compact /></span><span className="md:hidden"><Wordmark className="text-white" /></span></> : <Wordmark className="text-white" />}
          <Link href="/" className="text-[13px] text-white/80 md:hidden">View store</Link>
          <button type="button" onClick={() => setCollapsed((c) => !c)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-expanded={!collapsed}
            className="hidden size-9 place-items-center rounded-xl text-white/65 hover:bg-white/10 hover:text-white md:grid">
            <PanelLeft className="size-5" />
          </button>
        </div>
        <nav aria-label="Dashboard" className="mt-4 flex gap-1 overflow-x-auto md:mt-8 md:flex-col">
          {TABS.filter((t) => allowed.includes(t.id)).map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} aria-current={tab === t.id ? "page" : undefined} title={collapsed ? t.label : undefined} className={`${link(tab === t.id)} whitespace-nowrap`}>
              <t.Icon className="size-5 shrink-0" /><span className={label}>{t.label}</span>
            </button>
          ))}
        </nav>
        <div className="mt-auto hidden pt-6 md:block">
          <Link href="/" title={collapsed ? "View store" : undefined} className={`${link(false)}`}><Storefront className="size-5 shrink-0" /><span className={label}>View store</span></Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
      <header className="sticky top-0 z-10 flex h-16 items-center justify-between gap-4 border-b border-hairline bg-white/90 px-5 backdrop-blur sm:px-8">
        <div className="min-w-0">
          <p className="truncate text-[16px] font-semibold">{greeting}, {user.name.split(" ")[0]}</p>
          <p className="truncate text-[12px] text-muted">{today}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="hidden min-w-0 text-right sm:block">
            <p className="max-w-[180px] truncate text-[14px] font-medium">{user.name}</p>
            <p className="max-w-[180px] truncate text-[12px] text-muted">{roleLabel(user.role)} · {user.email}</p>
          </div>
          <span aria-hidden className="grid size-9 place-items-center rounded-full bg-[#0b1d3a] text-[13px] font-semibold text-white">{user.name.charAt(0).toUpperCase()}</span>
          <button onClick={out} aria-label="Sign out" title="Sign out" className="grid size-9 place-items-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink"><SignOut className="size-5" /></button>
        </div>
      </header>

      <main className="flex-1 p-5 sm:p-8">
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
          {tab === "config" && <ConfigPanel />}
          {tab === "users" && <UsersPanel />}
          {tab === "orders" && <div className="mt-6"><OrdersTable /></div>}
        </div>
      </main>
      </div>
    </div>
  );
}
