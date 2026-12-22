import type { ColumnConfig, Row } from "../types";

export function getValue(row: Row, col: ColumnConfig): unknown {
  const path = (col.path ?? col.key).split(".");
  let cur: unknown = row;
  for (const p of path) {
    if (cur == null || typeof cur !== "object") return undefined;
    cur = (cur as Record<string, unknown>)[p];
  }
  return cur;
}

export function isEmpty(v: unknown): boolean {
  return v === null || v === undefined || v === "" || (Array.isArray(v) && v.length === 0);
}

function formatMoney(v: number, cur: unknown): string {
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: String(cur) }).format(v);
  } catch {
    return v.toLocaleString("en-US");
  }
}

export function formatDate(v: unknown): string {
  const t = Date.parse(String(v));
  if (Number.isNaN(t)) return String(v);
  return new Date(t).toISOString().replace("T", " ").replace(/\.\d+Z$/, "Z");
}

/** Text shown in a cell and used by search + export of display values. */
export function formatCell(row: Row, col: ColumnConfig): string {
  const v = getValue(row, col);
  if (col.format) return col.format(v, row);
  if (isEmpty(v)) return "";
  switch (col.type) {
    case "number":
      return typeof v === "number" ? v.toLocaleString("en-US", { maximumFractionDigits: 6 }) : String(v);
    case "currency":
      return typeof v === "number" ? formatMoney(v, col.currencyKey ? getValue(row, { ...col, key: col.currencyKey, path: col.currencyKey }) : "USD") : String(v);
    case "date":
      return formatDate(v);
    case "boolean":
      return v ? "Yes" : "No";
    case "tags":
      return Array.isArray(v) ? v.join(", ") : String(v);
    default:
      return String(v);
  }
}

export function emptyLabel(v: unknown): string {
  if (v === null || v === undefined) return "null";
  if (v === "" || (Array.isArray(v) && v.length === 0)) return v === "" ? "empty" : "[]";
  return "";
}
