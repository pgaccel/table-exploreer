import type { ColumnConfig, Row } from "../types";
import { getValue } from "./format";

function csvCell(v: unknown): string {
  if (v === null || v === undefined) return "";
  const s = typeof v === "object" ? JSON.stringify(v) : String(v);
  return /[",\n\r]/.test(s) || /^\s|\s$/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(rows: Row[], cols: ColumnConfig[]): string {
  const head = cols.map((c) => csvCell(c.label)).join(",");
  const body = rows.map((r) => cols.map((c) => csvCell(getValue(r, c))).join(","));
  return "\ufeff" + [head, ...body].join("\r\n") + "\r\n";
}

export function toJson(rows: Row[], cols: ColumnConfig[]): string {
  const out = rows.map((r) => Object.fromEntries(cols.map((c) => [c.key, getValue(r, c) ?? null])));
  return JSON.stringify(out, null, 2);
}

export function download(filename: string, text: string, mime: string) {
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
