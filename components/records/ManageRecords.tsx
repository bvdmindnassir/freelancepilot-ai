"use client";

import { useState, useTransition } from "react";
import { RECORDS, type Table } from "@/lib/record-config";
import { deleteRecord, updateRecord } from "./actions";

export type Row = Record<string, string | number | null> & { id: string };

export function ManageRecords({ table, rows }: { table: Table; rows: Row[] }) {
  const { title, summary, fields, warning } = RECORDS[table];
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function run(action: () => Promise<string | null>) {
    setError("");
    startTransition(async () => {
      try {
        const problem = await action();
        if (problem) setError(problem);
        else setEditing(null);
      } catch {
        setError("Something went wrong. Check your connection and sign-in.");
      }
    });
  }

  function edit(row: Row) {
    setError("");
    setEditing(row.id);
    setDraft(Object.fromEntries(fields.map((f) => [f.name, String(row[f.name] ?? "")])));
  }

  const button = "rounded-lg border border-white/15 px-3 py-1 text-xs font-semibold disabled:opacity-50";

  return (
    <details className="card-surface mt-6 p-5">
      <summary className="cursor-pointer font-semibold text-white">{title} ({rows.length})</summary>
      {error && <p role="alert" className="mt-3 text-sm text-red-300">{error}</p>}
      <ul className="mt-3 divide-y divide-white/10">
        {rows.map((row) => (
          <li key={row.id} className="py-3">
            {editing === row.id ? (
              <form className="grid gap-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); run(() => updateRecord(table, row.id, draft)); }}>
                {fields.map((f) => {
                  const props = {
                    className: "glass-input w-full px-3 py-2 text-sm",
                    required: f.required,
                    value: draft[f.name] ?? "",
                    onChange: (e: { target: { value: string } }) => setDraft((d) => ({ ...d, [f.name]: e.target.value })),
                  };
                  return (
                    <label key={f.name} className="text-xs text-slate-300">
                      {f.label}
                      {f.type === "select" ? (
                        <select {...props}>{f.options?.map((o) => <option key={o}>{o}</option>)}</select>
                      ) : (
                        <input {...props} type={f.type ?? "text"} step={f.type === "number" ? "0.01" : undefined} />
                      )}
                    </label>
                  );
                })}
                <div className="flex gap-2 sm:col-span-2">
                  <button disabled={isPending} className={`${button} bg-blue-600 text-white`}>{isPending ? "Saving..." : "Save"}</button>
                  <button type="button" onClick={() => setEditing(null)} className={`${button} text-slate-300`}>Cancel</button>
                </div>
              </form>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <span className="min-w-0 truncate text-sm text-slate-200">{summary.map((key) => row[key]).filter(Boolean).join(" · ")}</span>
                <span className="flex shrink-0 gap-2">
                  <button type="button" onClick={() => edit(row)} className={`${button} text-sky-300`}>Edit</button>
                  <button type="button" disabled={isPending} className={`${button} text-red-300`}
                    onClick={() => { if (window.confirm(warning)) run(() => deleteRecord(table, row.id)); }}>
                    Delete
                  </button>
                </span>
              </div>
            )}
          </li>
        ))}
      </ul>
    </details>
  );
}
