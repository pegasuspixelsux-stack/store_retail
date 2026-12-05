"use client";
import { useStore } from "@/lib/store";
import { money } from "@/lib/format";
import type { OrderStatus } from "@/lib/products";

const STATUS_LABEL: Record<OrderStatus, string> = { Pending: "Pendiente", Shipped: "Enviado", Fulfilled: "Entregado" };
const STATUSES: OrderStatus[] = ["Pending", "Shipped", "Fulfilled"];
const tone: Record<OrderStatus, string> = { Pending: "text-warn bg-warn/10", Shipped: "text-accent-ink bg-accent/10", Fulfilled: "text-success bg-success/10" };

export function OrdersTable({ limit }: { limit?: number }) {
  const { orders, setOrderStatus } = useStore();
  const rows = limit ? orders.slice(0, limit) : orders;
  return (
    <div className="overflow-x-auto rounded-2xl bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.06)]">
      <table className="w-full min-w-[560px] text-left text-[14px]">
        <thead className="text-[12px] uppercase tracking-wider text-muted">
          <tr className="border-b border-hairline">
            {["Pedido", "Cliente", "Artículos", "Total", "Estado"].map((h) => <th key={h} scope="col" className="px-5 py-3 font-medium">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((o) => (
            <tr key={o.id} className="border-b border-hairline last:border-0">
              <td className="px-5 py-3.5 font-medium">{o.id}<span className="ml-2 text-[12px] font-normal text-muted">{o.date}</span></td>
              <td className="px-5 py-3.5">{o.customer}</td>
              <td className="px-5 py-3.5 tabular-nums">{o.items}</td>
              <td className="px-5 py-3.5 tabular-nums">{money(o.total)}</td>
              <td className="px-5 py-3.5">
                <select value={o.status} onChange={(e) => setOrderStatus(o.id, e.target.value as OrderStatus)} aria-label={`Estado del pedido ${o.id}`}
                  className={`h-8 appearance-none rounded-full px-3 text-[13px] font-medium outline-none focus:ring-2 focus:ring-accent ${tone[o.status]}`}>
                  {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
