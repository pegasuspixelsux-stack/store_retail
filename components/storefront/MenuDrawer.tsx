"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { Drawer } from "@/components/ui/Drawer";
import { CATEGORIES } from "@/lib/products";
import { useStore } from "@/lib/store";

type Props = { open: boolean; onClose: () => void; onCategory: (c: string) => void };

export function MenuDrawer({ open, onClose, onCategory }: Props) {
  const { user, signOut } = useStore();
  const row = "flex h-12 w-full items-center justify-between rounded-xl px-3 text-left text-[17px] font-medium hover:bg-surface transition-colors";
  const items = ["All", ...CATEGORIES];
  return (
    <Drawer open={open} onClose={onClose} title="Menu" side="right">
      <nav className="p-3" aria-label="Main">
        <p className="px-3 pb-2 pt-3 text-[12px] font-medium uppercase tracking-wider text-muted">Shop</p>
        {items.map((c, i) => (
          <motion.button
            key={c}
            initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.04 * i, type: "spring", stiffness: 420, damping: 38 }}
            onClick={() => { onCategory(c); onClose(); }}
            className={row}
          >
            {c === "All" ? "All products" : c}
          </motion.button>
        ))}
        <p className="px-3 pb-2 pt-6 text-[12px] font-medium uppercase tracking-wider text-muted">Account</p>
        {user ? (
          <>
            <Link href="/dashboard" onClick={onClose} className={row}>Dashboard</Link>
            <button onClick={() => { signOut(); onClose(); }} className={row}>Sign out</button>
          </>
        ) : (
          <Link href="/login" onClick={onClose} className={row}>Sign in</Link>
        )}
      </nav>
    </Drawer>
  );
}
