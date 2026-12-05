"use client";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { Bag, Menu, User } from "@/components/ui/Icons";

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`display text-[19px] font-semibold tracking-tight ${className}`} aria-label="Form home">
      Form<span className="text-accent">.</span>
    </Link>
  );
}

export function TopNav({ onMenu, onCart }: { onMenu: () => void; onCart: () => void }) {
  const { cartCount, ready, user } = useStore();
  const btn = "relative grid size-10 place-items-center rounded-full text-ink hover:bg-surface transition-colors";
  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-white/75 backdrop-blur-md supports-[backdrop-filter]:bg-white/70">
      <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between px-5 sm:px-8">
        <Wordmark />
        <div className="flex items-center gap-1">
          <Link href={user ? "/dashboard" : "/login"} className={`${btn} sm:w-auto sm:px-3 sm:gap-2 sm:flex text-[13px] font-medium`} aria-label={user ? "Dashboard" : "Sign in"}>
            <User />
            <span className="hidden sm:inline">{ready && user ? "Dashboard" : "Sign in"}</span>
          </Link>
          <button onClick={onCart} className={btn} aria-label={`Open cart${ready && cartCount ? `, ${cartCount} items` : ""}`}>
            <Bag />
            {ready && cartCount > 0 && (
              <span className="absolute right-0.5 top-0.5 grid min-w-[18px] h-[18px] place-items-center rounded-full bg-accent px-1 text-[11px] font-semibold leading-none text-white tabular-nums">
                {cartCount}
              </span>
            )}
          </button>
          <button onClick={onMenu} className={btn} aria-label="Open menu"><Menu /></button>
        </div>
      </div>
    </header>
  );
}
