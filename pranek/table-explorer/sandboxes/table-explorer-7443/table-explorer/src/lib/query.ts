import type { ColumnConfig, DatasetConfig, QueryState, Row } from "../types";
import { formatCell, getValue, isEmpty } from "./format";

export const EMPTY_TOKEN = "__empty__";

function splitRange(v: string): [string, string] {
  const [a = "", b = ""] = v.split("..");
  return [a, b];
}

function matchesFilter(row: Row, col: ColumnConfig, f: string): boolean {
  const v = getValue(row, col);
  switch (col.type) {
    case "enum": {
      const wanted = f.split(",");
      const s = isEmpty(v) ? EMPTY_TOKEN : String(v);
      return wanted.includes(s);
    }
    case "boolean":
      return String(Boolean(v)) === f && v !== null && v !== undefined;
    case "number":
    case "currency": {
      const [lo, hi] = splitRange(f);
      if (typeof v !== "number") return false;
      return (lo === "" || v >= Number(lo)) && (hi === "" || v <= Number(hi));
    }
    case "date": {
      const [lo, hi] = splitRange(f);
      if (isEmpty(v)) return false;
      const t = Date.parse(String(v));
      if (lo !== "" && t < Date.parse(lo + "T00:00:00Z")) return false;
      if (hi !== "" && t > Date.parse(hi + "T23:59:59.999Z")) return false;
      return true;
    }
    default: {
      if (f === EMPTY_TOKEN) return isEmpty(v);
      return formatCell(row, col).toLowerCase().includes(f.toLowerCase());
    }
  }
}

function compare(a: unknown, b: unknown, col: ColumnConfig): number {
  if (col.type === "number" || col.type === "currency") return Number(a) - Number(b);
  if (col.type === "date") return Date.parse(String(a)) - Date.parse(String(b));
  if (col.type === "boolean") return Number(Boolean(a)) - Number(Boolean(b));
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}

export function applyQuery(ds: DatasetConfig, rows: Row[], q: QueryState): Row[] {
  const cols = new Map(ds.columns.map((c) => [c.key, c]));
  const needle = q.q.trim().toLowerCase();
  const active = Object.entries(q.filters).filter(([k, v]) => v !== "" && cols.has(k));
  let out = rows;
  if (needle || active.length) {
    out = rows.filter((row) => {
      for (const [k, f] of active) if (!matchesFilter(row, cols.get(k)!, f)) return false;
      if (!needle) return true;
      return ds.columns.some((c) => formatCell(row, c).toLowerCase().includes(needle) || String(getValue(row, c) ?? "").toLowerCase().includes(needle));
    });
  }
  const sorts = q.sort.filter((s) => cols.has(s.key));
  if (sorts.length) {
    out = [...out].sort((x, y) => {
      for (const s of sorts) {
        const col = cols.get(s.key)!;
        const a = getValue(x, col);
        const b = getValue(y, col);
        const ea = isEmpty(a);
        const eb = isEmpty(b);
        if (ea || eb) {
          if (ea && eb) continue;
          return ea ? 1 : -1;
        }
        const c = compare(a, b, col);
        if (c !== 0) return s.dir === "asc" ? c : -c;
      }
      return x.__i - y.__i;
    });
  }
  return out;
}
