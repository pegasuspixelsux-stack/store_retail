"use client";
import { useState } from "react";
import { Drawer } from "@/components/ui/Drawer";
import { ProductImage } from "@/components/ui/ProductImage";
import { Minus, Plus, Check } from "@/components/ui/Icons";
import { money } from "@/lib/format";
import { useStore } from "@/lib/store";

export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { cart, products, cartTotal, setQty, clearCart } = useStore();
  const [done, setDone] = useState(false);
  const lines = cart.map((l) => ({ ...l, p: products.find((p) => p.id === l.id)! }));
  const step = "grid size-8 place-items-center rounded-full bg-surface hover:bg-black/5 disabled:opacity-40";

  const close = () => { onClose(); setTimeout(() => setDone(false), 300); };

  return (
    <Drawer open={open} onClose={close} title="Carrito" side="right">
      {done ? (
        <div className="grid h-full place-items-center p-8 text-center">
          <div>
            <div className="mx-auto grid size-14 place-items-center rounded-full bg-success/10 text-success"><Check className="size-7" /></div>
            <p className="display mt-5 text-[22px] font-semibold">Pedido realizado</p>
            <p className="mt-1 text-muted">Esto es una compra de demostración: no se cobró nada.</p>
            <button onClick={close} className="mt-6 h-11 rounded-full bg-surface px-6 text-[14px] font-medium hover:bg-black/5">Seguir comprando</button>
          </div>
        </div>
      ) : lines.length === 0 ? (
        <div className="grid h-full place-items-center p-8 text-center">
          <div>
            <p className="display text-[22px] font-semibold">Tu carrito está vacío</p>
            <p className="mt-1 text-muted">Agregá algo que te guste.</p>
          </div>
        </div>
      ) : (
        <div className="flex h-full flex-col">
          <ul className="flex-1 divide-y divide-hairline overflow-y-auto px-6">
            {lines.map(({ id, qty, p }) => (
              <li key={id} className="flex gap-4 py-5">
                <div className="size-20 shrink-0 overflow-hidden rounded-xl bg-surface"><ProductImage p={p} artClassName="p-2" /></div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex justify-between gap-3">
                    <p className="truncate text-[15px] font-semibold">{p.name}</p>
                    <p className="text-[15px] tabular-nums">{money(p.price * qty)}</p>
                  </div>
                  <p className="text-[13px] text-muted">{money(p.price)} c/u</p>
                  <div className="mt-auto flex items-center gap-3">
                    <button className={step} onClick={() => setQty(id, qty - 1)} aria-label={`Disminuir ${p.name}`}><Minus className="size-4" /></button>
                    <span className="w-5 text-center text-[14px] tabular-nums" aria-live="polite">{qty}</span>
                    <button className={step} onClick={() => setQty(id, qty + 1)} disabled={qty >= p.stock} aria-label={`Aumentar ${p.name}`}><Plus className="size-4" /></button>
                    <button onClick={() => setQty(id, 0)} className="ml-auto text-[13px] text-muted hover:text-ink">Quitar</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="border-t border-hairline p-6">
            <div className="flex justify-between text-[15px]"><span className="text-muted">Subtotal</span><span className="font-semibold tabular-nums">{money(cartTotal)}</span></div>
            <p className="mt-1 text-[13px] text-muted">El envío y los impuestos se calculan al finalizar la compra.</p>
            <button onClick={() => { clearCart(); setDone(true); }} className="mt-4 h-12 w-full rounded-full bg-accent text-[15px] font-medium text-white transition-[background-color,transform] hover:bg-accent-hover active:scale-[0.98]">Check out</button>
          </div>
        </div>
      )}
    </Drawer>
  );
}
