"use client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Close } from "./Icons";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  side?: "left" | "right" | "center";
  children: React.ReactNode;
};

const spring = { type: "spring", stiffness: 420, damping: 40, mass: 0.9 } as const;
const noop = () => () => {};

export function Drawer({ open, onClose, title, side = "right", children }: Props) {
  // true on the client only, so the portal never renders during SSR
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const panel = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; });

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onCloseRef.current();
      if (e.key !== "Tab" || !panel.current) return;
      const f = panel.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])');
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      prev?.focus?.();
    };
  }, [open]);

  if (!mounted) return null;

  const variants =
    side === "center"
      ? { initial: { opacity: 0, scale: 0.97, y: 8 }, animate: { opacity: 1, scale: 1, y: 0 }, exit: { opacity: 0, scale: 0.98, y: 4 } }
      : { initial: { x: side === "right" ? "100%" : "-100%" }, animate: { x: 0 }, exit: { x: side === "right" ? "100%" : "-100%" } };

  const pos =
    side === "center"
      ? "left-1/2 top-1/2 w-[min(92vw,640px)] max-h-[88dvh] -translate-x-1/2 -translate-y-1/2 rounded-3xl"
      : `top-0 bottom-0 w-[min(100vw,420px)] ${side === "right" ? "right-0" : "left-0"}`;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50" key="drawer">
          <motion.div
            className="absolute inset-0 bg-black/30 backdrop-blur-[2px]"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            ref={panel}
            role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}
            className={`absolute flex flex-col bg-canvas outline-none shadow-[0_0_0_1px_rgba(0,0,0,0.06)] ${pos}`}
            {...variants}
            transition={spring}
          >
            <div className="flex items-center justify-between px-6 h-16 shrink-0 border-b border-hairline">
              <h2 className="display text-[17px] font-semibold">{title}</h2>
              <button onClick={onClose} aria-label={`Cerrar ${title}`} className="grid size-9 place-items-center rounded-full text-muted hover:bg-surface hover:text-ink transition-colors">
                <Close />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
