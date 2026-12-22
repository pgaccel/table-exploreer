import { useEffect, useRef, useState } from "react";
import type { QueryState } from "../types";
import { parseQuery, serializeQuery } from "../lib/url";

interface SavedView {
  id: string;
  name: string;
  query: string;
}

const key = (ds: string) => `table-explorer.savedViews.${ds}`;

function load(ds: string): SavedView[] {
  try {
    const v = JSON.parse(localStorage.getItem(key(ds)) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => x && typeof x.name === "string" && typeof x.query === "string") : [];
  } catch {
    return [];
  }
}

export function SavedViews({ q, onApply }: { q: QueryState; onApply: (s: QueryState) => void }) {
  const [open, setOpen] = useState(false);
  const [views, setViews] = useState<SavedView[]>(() => load(q.ds));
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => setViews(load(q.ds)), [q.ds]);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);

  const persist = (next: SavedView[]) => {
    setViews(next);
    try {
      localStorage.setItem(key(q.ds), JSON.stringify(next));
    } catch {
      /* storage unavailable */
    }
  };

  const save = () => {
    const n = name.trim();
    if (!n) return;
    const query = serializeQuery({ ...q, page: 1, row: null });
    const existing = views.find((v) => v.name.toLowerCase() === n.toLowerCase());
    persist(existing ? views.map((v) => (v === existing ? { ...v, query } : v)) : [...views, { id: String(Date.now()), name: n, query }]);
    setName("");
  };
  const apply = (v: SavedView) => {
    const next = parseQuery(v.query);
    window.history.replaceState(null, "", serializeQuery(next));
    onApply(next);
    setOpen(false);
  };
  const rename = (v: SavedView) => {
    const n = editName.trim();
    if (n) persist(views.map((x) => (x.id === v.id ? { ...x, name: n } : x)));
    setEditing(null);
  };

  return (
    <div className="relative" ref={ref}>
      <button className="btn" aria-haspopup="true" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        Saved views{views.length ? ` (${views.length})` : ""}
      </button>
      {open && (
        <div className="absolute left-0 top-full mt-1 z-30 w-80 p-3 flex flex-col gap-2 rounded border border-[var(--border)] bg-[var(--surface)] shadow-lg" role="menu">
          <form className="flex gap-2" onSubmit={(e) => (e.preventDefault(), save())}>
            <input className="field flex-1" placeholder="Name for current view" aria-label="Saved view name" value={name} onChange={(e) => setName(e.target.value)} />
            <button className="btn" type="submit" disabled={!name.trim()}>Save</button>
          </form>
          {views.length === 0 ? (
            <div className="text-[13px] text-[var(--ink-muted)]">No saved views for this dataset.</div>
          ) : (
            <ul className="m-0 p-0 list-none flex flex-col gap-1 max-h-64 overflow-auto">
              {views.map((v) => (
                <li key={v.id} className="flex items-center gap-1">
                  {editing === v.id ? (
                    <>
                      <input className="field flex-1" autoFocus aria-label="New name" value={editName} onChange={(e) => setEditName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && rename(v)} />
                      <button className="btn" onClick={() => rename(v)}>OK</button>
                    </>
                  ) : (
                    <>
                      <button className="btn flex-1 text-left truncate" onClick={() => apply(v)} title="Apply this view">{v.name}</button>
                      <button className="btn" onClick={() => (setEditing(v.id), setEditName(v.name))} aria-label={`Rename ${v.name}`}>Rename</button>
                      <button className="btn" onClick={() => persist(views.filter((x) => x.id !== v.id))} aria-label={`Delete ${v.name}`}>Delete</button>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
