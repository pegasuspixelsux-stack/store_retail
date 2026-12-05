"use client";
import { useState } from "react";
import { useStore, type UserInput } from "@/lib/store";
import { ROLES, roleLabel, type Role, type StaffUser } from "@/lib/auth";

const card = "rounded-2xl bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.06)]";
const input = "mt-1.5 h-11 w-full rounded-xl border border-hairline bg-white px-3.5 text-[15px] outline-none focus:ring-2 focus:ring-accent";
const tone: Record<Role, string> = { admin: "bg-accent/10 text-accent-ink", gerente: "bg-warn/10 text-warn", salesperson: "bg-black/5 text-muted" };
const EMPTY: UserInput = { name: "", email: "", role: "salesperson", active: true, password: "" };

export function UsersPanel() {
  const { users, user: me, addUser, updateUser, deleteUser } = useStore();
  const [editing, setEditing] = useState<{ id: string | null; form: UserInput } | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const open = (u?: StaffUser) => {
    setError(""); setNotice("");
    setEditing({ id: u?.id ?? null, form: u ? { name: u.name, email: u.email, role: u.role, active: u.active, password: "" } : EMPTY });
  };
  const set = <K extends keyof UserInput>(k: K, v: UserInput[K]) => setEditing((e) => e && { ...e, form: { ...e.form, [k]: v } });
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const err = editing.id ? updateUser(editing.id, editing.form) : addUser(editing.form);
    if (err) return setError(err);
    setNotice(editing.id ? "Usuario actualizado." : "Usuario agregado."); setEditing(null);
  };
  const remove = (u: StaffUser) => {
    if (!window.confirm(`¿Eliminar a ${u.name}? No se puede deshacer.`)) return;
    const err = deleteUser(u.id);
    setNotice(""); setError(err ?? "");
    if (!err) setNotice("Usuario eliminado.");
  };

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[14px] text-muted">{users.length} {users.length === 1 ? "usuario" : "usuarios"}</p>
        <button onClick={() => open()} className="h-10 rounded-full bg-accent px-5 text-[14px] font-medium text-white hover:bg-accent-hover active:scale-[0.98]">Agregar usuario</button>
      </div>

      <ul className="mt-4 grid gap-2 sm:grid-cols-3" aria-label="Roles">
        {ROLES.map((r) => (
          <li key={r.id} className={`${card} p-4`}>
            <span className={`rounded-full px-2.5 py-0.5 text-[12px] font-medium ${tone[r.id]}`}>{r.label}</span>
            <p className="mt-2 text-[13px] text-muted">{r.blurb}</p>
          </li>
        ))}
      </ul>

      {(notice || (error && !editing)) && <p role={error ? "alert" : "status"} className={`mt-4 rounded-xl px-4 py-3 text-[13px] ${error ? "bg-danger/10 text-danger" : "bg-success/10 text-success"}`}>{error || notice}</p>}

      {editing && (
        <form onSubmit={save} noValidate className={`${card} mt-4 p-5 sm:p-6`} aria-label={editing.id ? "Editar usuario" : "Agregar usuario"}>
          <h2 className="text-[17px] font-semibold">{editing.id ? "Editar usuario" : "Agregar usuario"}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div><label htmlFor="u-name" className="text-[13px] font-medium">Nombre</label>
              <input id="u-name" value={editing.form.name} onChange={(e) => set("name", e.target.value)} autoComplete="off" className={input} /></div>
            <div><label htmlFor="u-email" className="text-[13px] font-medium">Email</label>
              <input id="u-email" type="email" value={editing.form.email} onChange={(e) => set("email", e.target.value)} autoComplete="off" className={input} /></div>
            <div><label htmlFor="u-role" className="text-[13px] font-medium">Rol</label>
              <select id="u-role" value={editing.form.role} onChange={(e) => set("role", e.target.value as Role)} disabled={editing.id === me?.id} className={input}>
                {ROLES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
              </select></div>
            <div><label htmlFor="u-pw" className="text-[13px] font-medium">{editing.id ? "Nueva contraseña (opcional)" : "Contraseña"}</label>
              <input id="u-pw" type="password" value={editing.form.password} onChange={(e) => set("password", e.target.value)} autoComplete="new-password" placeholder="Al menos 6 caracteres" className={input} /></div>
          </div>
          <label className="mt-4 flex items-center gap-2 text-[14px]">
            <input type="checkbox" checked={editing.form.active} disabled={editing.id === me?.id} onChange={(e) => set("active", e.target.checked)} className="size-4 accent-[var(--accent)]" />
            Activo (puede iniciar sesión)
          </label>
          {error && <p role="alert" className="mt-4 rounded-xl bg-danger/10 px-4 py-3 text-[13px] text-danger">{error}</p>}
          <div className="mt-5 flex gap-3">
            <button type="submit" className="h-10 rounded-full bg-accent px-5 text-[14px] font-medium text-white hover:bg-accent-hover">Guardar</button>
            <button type="button" onClick={() => { setEditing(null); setError(""); }} className="h-10 rounded-full bg-surface px-5 text-[14px] font-medium hover:bg-black/5">Cancelar</button>
          </div>
        </form>
      )}

      <div className={`${card} mt-4 overflow-x-auto`}>
        <table className="w-full min-w-[560px] text-left text-[14px]">
          <thead className="text-[12px] uppercase tracking-wider text-muted">
            <tr className="border-b border-hairline">
              {["Usuario", "Rol", "Estado", ""].map((h, i) => <th key={i} scope="col" className="px-5 py-3 font-medium">{h || <span className="sr-only">Acciones</span>}</th>)}
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-hairline last:border-0">
                <td className="px-5 py-3.5"><p className="font-medium">{u.name}{u.id === me?.id && <span className="ml-2 text-[12px] font-normal text-muted">(vos)</span>}</p><p className="text-[12px] text-muted">{u.email}</p></td>
                <td className="px-5 py-3.5"><span className={`rounded-full px-2.5 py-0.5 text-[12px] font-medium ${tone[u.role]}`}>{roleLabel(u.role)}</span></td>
                <td className="px-5 py-3.5 text-[13px] text-muted">{u.active ? "Activo" : "Deshabilitado"}</td>
                <td className="px-5 py-3.5 text-right whitespace-nowrap">
                  <button onClick={() => open(u)} className="text-[13px] text-accent-ink hover:underline">Editar</button>
                  {u.id !== me?.id && <button onClick={() => remove(u)} className="ml-4 text-[13px] text-danger hover:underline">Eliminar</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
