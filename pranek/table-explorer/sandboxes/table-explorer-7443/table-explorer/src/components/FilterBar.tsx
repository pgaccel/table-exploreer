import { useMemo } from "react";
import type { ColumnConfig, Row } from "../types";
import { getValue, isEmpty } from "../lib/format";
import { EMPTY_TOKEN } from "../lib/query";

interface Props {
  columns: ColumnConfig[];
  rows: Row[];
  filters: Record<string, string>;
  onChange: (key: string, value: string) => void;
}

function RangeInput({ type, value, onChange }: { type: "number" | "date"; value: string; onChange: (v: string) => void }) {
  const [lo = "", hi = ""] = value.split("..");
  const set = (a: string, b: string) => onChange(a || b ? `${a}..${b}` : "");
  return (
    <div className="flex gap-1">
      <input className="field w-full" type={type} aria-label="from" placeholder="min" value={lo} onChange={(e) => set(e.target.value, hi)} />
      <input className="field w-full" type={type} aria-label="to" placeholder="max" value={hi} onChange={(e) => set(lo, e.target.value)} />
    </div>
  );
}

function Control({ col, rows, value, onChange }: { col: ColumnConfig; rows: Row[]; value: string; onChange: (v: string) => void }) {
  const options = useMemo(() => {
    if (col.type !== "enum") return [];
    if (col.options) return col.options;
    return [...new Set(rows.filter((r) => !isEmpty(getValue(r, col))).map((r) => String(getValue(r, col))))].sort();
  }, [col, rows]);
  if (col.type === "enum")
    return (
      <select className="field w-full" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Any</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
        <option value={EMPTY_TOKEN}>(empty)</option>
      </select>
    );
  if (col.type === "boolean")
    return (
      <select className="field w-full" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Any</option>
        <option value="true">Yes</option>
        <option value="false">No</option>
      </select>
    );
  if (col.type === "number" || col.type === "currency") return <RangeInput type="number" value={value} onChange={onChange} />;
  if (col.type === "date") return <RangeInput type="date" value={value} onChange={onChange} />;
  return <input className="field w-full" placeholder="contains…" value={value === EMPTY_TOKEN ? "" : value} onChange={(e) => onChange(e.target.value)} />;
}

export function FilterBar({ columns, rows, filters, onChange }: Props) {
  const cols = columns.filter((c) => c.filterable !== false);
  return (
    <div className="grid gap-3 p-3 border border-[var(--border)] rounded-md bg-[var(--surface-subtle)]" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))" }} aria-label="Column filters">
      {cols.map((c) => (
        <label key={c.key} className="flex flex-col gap-1 text-xs text-[var(--ink-muted)] min-w-0">
          {c.label}
          <Control col={c} rows={rows} value={filters[c.key] ?? ""} onChange={(v) => onChange(c.key, v)} />
        </label>
      ))}
    </div>
  );
}
