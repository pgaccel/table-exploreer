import type { AggFn, ColumnConfig, Row } from "../types";
import { formatCell, getValue, isEmpty } from "./format";

export interface GroupNode {
  id: string;
  level: number;
  /** column key -> display label for this group's own level */
  key: string;
  label: string;
  rows: Row[];
  children: GroupNode[] | null;
}

export const isAggCol = (c: ColumnConfig) => c.type === "number" || c.type === "currency" || c.type === "date";

export function buildGroups(rows: Row[], cols: ColumnConfig[], keys: string[], level = 0, parent = ""): GroupNode[] {
  const col = cols.find((c) => c.key === keys[level]);
  if (!col) return [];
  const map = new Map<string, Row[]>();
  for (const r of rows) {
    const v = getValue(r, col);
    const k = isEmpty(v) ? "(empty)" : formatCell(r, col);
    const a = map.get(k);
    if (a) a.push(r);
    else map.set(k, [r]);
  }
  return [...map.entries()]
    .sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true }))
    .map(([label, rs]) => {
      const id = `${parent}/${col.key}=${label}`;
      return { id, level, key: col.key, label, rows: rs, children: level + 1 < keys.length ? buildGroups(rs, cols, keys, level + 1, id) : null };
    });
}

export interface AggResult { count: number; sum?: number; avg?: number; min?: number; max?: number }

export function aggregate(rows: Row[], col: ColumnConfig): AggResult {
  const date = col.type === "date";
  const vals: number[] = [];
  for (const r of rows) {
    const v = getValue(r, col);
    if (isEmpty(v)) continue;
    const n = date ? Date.parse(String(v)) : typeof v === "number" ? v : NaN;
    if (!Number.isNaN(n)) vals.push(n);
  }
  if (!vals.length) return { count: 0 };
  let min = vals[0], max = vals[0], sum = 0;
  for (const n of vals) { if (n < min) min = n; if (n > max) max = n; sum += n; }
  return { count: vals.length, sum: date ? undefined : sum, avg: date ? undefined : sum / vals.length, min, max };
}

export function fmtAgg(col: ColumnConfig, fn: AggFn, r: AggResult): string {
  const v = r[fn];
  if (fn === "count") return String(r.count);
  if (v === undefined) return "";
  if (col.type === "date") return new Date(v).toISOString().slice(0, 10);
  return v.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

export function aggHeaders(cols: ColumnConfig[], aggs: AggFn[]) {
  const out: { col: ColumnConfig; fn: AggFn }[] = [];
  for (const c of cols.filter(isAggCol))
    for (const fn of aggs) if (fn !== "count" && !(c.type === "date" && (fn === "sum" || fn === "avg"))) out.push({ col: c, fn });
  return out;
}

export function flatten(nodes: GroupNode[], out: GroupNode[] = []): GroupNode[] {
  for (const n of nodes) { out.push(n); if (n.children) flatten(n.children, out); }
  return out;
}

function exportTable(nodes: GroupNode[], cols: ColumnConfig[], keys: string[], aggs: AggFn[]) {
  const heads = aggHeaders(cols, aggs);
  const groupLabels = keys.map((k) => cols.find((c) => c.key === k)?.label ?? k);
  const header = [...groupLabels, "Rows", ...heads.map((h) => `${h.fn} ${h.col.label}`)];
  const rows = flatten(nodes).map((n) => {
    const g = keys.map((_, i) => (i === n.level ? n.label : ""));
    const a = heads.map((h) => fmtAggRaw(h.col, h.fn, aggregate(n.rows, h.col)));
    return [...g, n.rows.length, ...a];
  });
  return { header, rows };
}

function fmtAggRaw(col: ColumnConfig, fn: AggFn, r: AggResult): string | number | null {
  const v = r[fn];
  if (v === undefined) return null;
  return col.type === "date" ? new Date(v).toISOString().slice(0, 10) : Math.round(v * 100) / 100;
}

const cell = (v: unknown) => {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function groupsToCsv(nodes: GroupNode[], cols: ColumnConfig[], keys: string[], aggs: AggFn[]): string {
  const { header, rows } = exportTable(nodes, cols, keys, aggs);
  return "\ufeff" + [header, ...rows].map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}

export function groupsToJson(nodes: GroupNode[], cols: ColumnConfig[], keys: string[], aggs: AggFn[]): string {
  const heads = aggHeaders(cols, aggs);
  const conv = (n: GroupNode): unknown => ({
    [n.key]: n.label,
    count: n.rows.length,
    aggregates: Object.fromEntries(heads.map((h) => [`${h.fn}_${h.col.key}`, fmtAggRaw(h.col, h.fn, aggregate(n.rows, h.col))])),
    ...(n.children ? { groups: n.children.map(conv) } : {}),
  });
  return JSON.stringify(nodes.map(conv), null, 2);
}
