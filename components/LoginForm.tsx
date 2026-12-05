"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { useStore } from "@/lib/store";
import { Wordmark } from "@/components/storefront/TopNav";
import { Eye, EyeOff } from "@/components/ui/Icons";
import { DEMO_ACCOUNTS, DEMO_PASSWORD, roleLabel } from "@/lib/auth";

export function LoginForm() {
  const router = useRouter();
  const { login } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [touched, setTouched] = useState({ email: false, password: false });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const emailErr = touched.email && !/^\S+@\S+\.\S+$/.test(email) ? "Ingresá un email válido." : "";
  const pwErr = touched.password && password.length < 6 ? "La contraseña debe tener al menos 6 caracteres." : "";

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    setError("");
    if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 6) return;
    setBusy(true);
    setTimeout(() => {
      if (login(email, password)) {
        router.push("/dashboard");
      } else {
        setBusy(false);
        setError("Email o contraseña incorrectos.");
      }
    }, 450);
  };

  const field = (bad: boolean) =>
    `mt-1.5 h-12 w-full rounded-xl border bg-white px-4 text-[16px] outline-none transition-shadow focus:ring-2 ${bad ? "border-danger focus:ring-danger/40" : "border-hairline focus:ring-accent"}`;

  return (
    <main className="grid min-h-dvh place-items-center bg-surface px-5 py-12">
      <motion.div
        initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 34 }}
        className="w-full max-w-[400px]"
      >
        <div className="mb-8 text-center"><Wordmark className="text-[24px]" /></div>
        <form onSubmit={submit} noValidate className="rounded-3xl bg-white p-8 shadow-[0_0_0_1px_rgba(0,0,0,0.06)]">
          <h1 className="display text-[26px] font-semibold">Iniciar sesión</h1>
          <p className="mt-1 text-[14px] text-muted">Gestioná tu catálogo y tus pedidos.</p>

          <div className="mt-6">
            <label htmlFor="email" className="text-[13px] font-medium">Email</label>
            <input id="email" type="email" autoComplete="email" value={email}
              onChange={(e) => setEmail(e.target.value)} onBlur={() => setTouched((t) => ({ ...t, email: true }))}
              aria-invalid={!!emailErr} aria-describedby={emailErr ? "email-err" : undefined} className={field(!!emailErr)} />
            {emailErr && <p id="email-err" className="mt-1.5 text-[13px] text-danger">{emailErr}</p>}
          </div>

          <div className="mt-4">
            <label htmlFor="password" className="text-[13px] font-medium">Contraseña</label>
            <div className="relative">
              <input id="password" type={show ? "text" : "password"} autoComplete="current-password" value={password}
                onChange={(e) => setPassword(e.target.value)} onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                aria-invalid={!!pwErr} aria-describedby={pwErr ? "pw-err" : undefined} className={`${field(!!pwErr)} pr-12`} />
              <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"} aria-pressed={show}
                className="absolute right-2 top-[calc(50%+3px)] grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted hover:text-ink">
                {show ? <EyeOff /> : <Eye />}
              </button>
            </div>
            {pwErr && <p id="pw-err" className="mt-1.5 text-[13px] text-danger">{pwErr}</p>}
          </div>

          {error && <p role="alert" className="mt-4 rounded-xl bg-danger/10 px-4 py-3 text-[13px] text-danger">{error}</p>}

          <button type="submit" disabled={busy}
            className="mt-6 h-12 w-full rounded-full bg-accent text-[15px] font-medium text-white transition-[background-color,transform] hover:bg-accent-hover active:scale-[0.98] disabled:opacity-70">
            {busy ? "Ingresando…" : "Ingresar"}
          </button>

          <div className="mt-5 border-t border-hairline pt-4">
            <p className="text-[12px] text-muted">Cuentas de demostración (contraseña {DEMO_PASSWORD})</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {DEMO_ACCOUNTS.map((a) => (
                <button key={a.email} type="button" onClick={() => { setEmail(a.email); setPassword(DEMO_PASSWORD); setError(""); }}
                  className="h-9 rounded-full bg-surface px-3.5 text-[13px] font-medium hover:bg-black/5">{roleLabel(a.role)}</button>
              ))}
            </div>
          </div>
        </form>
        <p className="mt-6 text-center">
          <Link href="/" className="inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[14px] font-medium text-muted transition-colors hover:text-ink">
            <span aria-hidden>←</span> Volver al sitio
          </Link>
        </p>
      </motion.div>
    </main>
  );
}
