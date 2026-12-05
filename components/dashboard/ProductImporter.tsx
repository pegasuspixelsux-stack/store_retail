"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { Drawer } from "@/components/ui/Drawer";
import { CSV_HEADERS, SAMPLE_ROWS, parseCsv, sampleCsv, toProducts, type ImportRow } from "@/lib/csv";

export function ProductImporter({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { addProducts } = useStore();
  const [rows, setRows] = useState<ImportRow[] | null>(null);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");

  const reset = () => { setRows(null); setFileName(""); setError(""); };
  const close = () => { reset(); onClose(); };
  const valid = rows?.filter((r) => r.product) ?? [];
  const bad = rows?.filter((r) => !r.product) ?? [];

  const download = () => {
    const url = URL.createObjectURL(new Blob(["﻿" + sampleCsv()], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = "products-sample.csv"; a.click();
    URL.revokeObjectURL(url);
  };
  const onFile = async (f?: File) => {
    if (!f) return;
    reset();
    if (!/\.(csv|txt)$/i.test(f.name) && !f.type.includes("csv")) return setError("Upload a .csv file. In Excel use File → Save As → CSV.");
    if (f.size > 2 * 1024 * 1024) return setError("File must be under 2 MB.");
    const res = toProducts(parseCsv(await f.text()));
    setFileName(f.name);
    if (res.headerError) return setError(res.headerError);
    if (!res.rows.length) return setError("No product rows found below the header.");
    setRows(res.rows);
  };
  const confirm = () => { addProducts(valid.map((r) => r.product!)); close(); };

  const cell = "border border-hairline px-3 py-2 text-[13px] whitespace-nowrap";
  return (
    <Drawer open={open} onClose={close} title="Import products" side="right">
      <div className="flex min-h-full flex-col gap-5 p-6">
        <section aria-labelledby="imp-ref">
          <h3 id="imp-ref" className="text-[14px] font-semibold">1. Use this layout</h3>
          <p className="mt-1 text-[13px] text-muted">One product per row. Keep the header row. Category: Audio, Workspace, Accessories or Home. Published: yes / no.</p>
          <div className="mt-3 overflow-x-auto rounded-xl border border-hairline bg-white" role="region" aria-label="Sample spreadsheet" tabIndex={0}>
            <table className="min-w-full border-collapse text-left">
              <thead>
                <tr className="bg-surface text-[11px] text-muted"><th className="w-8 border border-hairline" aria-hidden />{CSV_HEADERS.map((_, i) => <th key={i} aria-hidden className="border border-hairline px-3 py-1 text-center font-medium">{String.fromCharCode(65 + i)}</th>)}</tr>
                <tr className="bg-[#e8f0e6]"><th scope="row" className="border border-hairline bg-surface px-2 text-[11px] font-medium text-muted">1</th>{CSV_HEADERS.map((h) => <th key={h} scope="col" className={`${cell} font-semibold`}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {SAMPLE_ROWS.map((r, i) => (
                  <tr key={i}><th scope="row" className="border border-hairline bg-surface px-2 text-[11px] font-medium text-muted">{i + 2}</th>
                    {r.map((c, j) => <td key={j} className={`${cell} ${j === 2 ? "max-w-[180px] truncate" : ""}`}>{c}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
          <button type="button" onClick={download} className="mt-3 h-10 rounded-full bg-surface px-4 text-[14px] font-medium hover:bg-black/5">Download sample (.csv)</button>
          <p className="mt-1.5 text-[12px] text-muted">Opens in Excel, Numbers or Google Sheets. Save your edited sheet as CSV to upload.</p>
        </section>

        <section aria-labelledby="imp-up">
          <h3 id="imp-up" className="text-[14px] font-semibold">2. Upload your file</h3>
          <label htmlFor="imp-file" className="mt-2 flex h-24 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-black/20 bg-surface text-[14px] text-muted hover:bg-black/5 focus-within:ring-2 focus-within:ring-accent">
            <span className="font-medium text-ink">{fileName || "Choose a .csv file"}</span>
            <span className="text-[12px]">up to 2 MB</span>
            <input id="imp-file" type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
          {error && <p role="alert" className="mt-3 rounded-xl bg-danger/10 px-4 py-3 text-[13px] text-danger">{error}</p>}
        </section>

        {rows && (
          <section aria-labelledby="imp-prev" aria-live="polite">
            <h3 id="imp-prev" className="text-[14px] font-semibold">3. Review</h3>
            <p className="mt-1 text-[13px]"><span className="font-medium text-success">{valid.length} ready</span>{bad.length > 0 && <> · <span className="font-medium text-danger">{bad.length} with errors (skipped)</span></>}</p>
            {bad.length > 0 && (
              <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto rounded-xl bg-danger/5 p-3 text-[13px] text-danger">
                {bad.map((r) => <li key={r.line}>Row {r.line}: {r.errors.join("; ")}</li>)}
              </ul>
            )}
          </section>
        )}

        <div className="mt-auto flex gap-3 pt-2">
          <button type="button" onClick={close} className="h-12 flex-1 rounded-full bg-surface text-[15px] font-medium hover:bg-black/5">Cancel</button>
          <button type="button" onClick={confirm} disabled={!valid.length} className="h-12 flex-1 rounded-full bg-accent text-[15px] font-medium text-white hover:bg-accent-hover active:scale-[0.98] disabled:opacity-50">
            {valid.length ? `Import ${valid.length} product${valid.length > 1 ? "s" : ""}` : "Import"}
          </button>
        </div>
      </div>
    </Drawer>
  );
}
