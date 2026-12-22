import type { QueryState } from "../types";
import { datasets } from "../datasets";
import type { AggFn } from "../types";

export const AGG_FNS: AggFn[] = ["count", "sum", "avg", "min", "max"];
export const DEFAULT_AGGS: AggFn[] = ["count", "sum", "avg", "min", "max"];

export const DEFAULT_SIZE = 100;
export const PAGE_SIZES = [25, 50, 100, 250, 0];

export function parseQuery(search: string): QueryState {
  const p = new URLSearchParams(search);
  const ds = datasets.some((d) => d.id === p.get("ds")) ? p.get("ds")! : datasets[0].id;
  const sort = (p.get("sort") ?? "")
    .split(",")
    .filter(Boolean)
    .map((s) => {
      const [key, dir] = s.split(":");
      return { key, dir: dir === "desc" ? ("desc" as const) : ("asc" as const) };
    });
  const filters: Record<string, string> = {};
  p.forEach((v, k) => {
    if (k.startsWith("f.") && v) filters[k.slice(2)] = v;
  });
  const size = p.has("size") ? Number(p.get("size")) : DEFAULT_SIZE;
  const row = p.get("row");
  const dsCfg = datasets.find((d) => d.id === ds)!;
  const group = (p.get("group") ?? "").split(",").filter((k) => dsCfg.columns.some((c) => c.key === k));
  const aggs = p.has("agg") ? (p.get("agg") ?? "").split(",").filter((a): a is AggFn => AGG_FNS.includes(a as AggFn)) : DEFAULT_AGGS;
  return {
    group,
    aggs,
    ds,
    q: p.get("q") ?? "",
    sort,
    filters,
    page: Math.max(1, Number(p.get("page")) || 1),
    size: PAGE_SIZES.includes(size) ? size : DEFAULT_SIZE,
    row: row !== null && row !== "" && !Number.isNaN(Number(row)) ? Number(row) : null,
  };
}

export function serializeQuery(q: QueryState): string {
  const p = new URLSearchParams();
  if (q.ds !== datasets[0].id) p.set("ds", q.ds);
  if (q.q) p.set("q", q.q);
  if (q.sort.length) p.set("sort", q.sort.map((s) => `${s.key}:${s.dir}`).join(","));
  for (const [k, v] of Object.entries(q.filters)) if (v) p.set(`f.${k}`, v);
  if (q.page > 1) p.set("page", String(q.page));
  if (q.size !== DEFAULT_SIZE) p.set("size", String(q.size));
  if (q.row !== null) p.set("row", String(q.row));
  if (q.group.length) p.set("group", q.group.join(","));
  if (q.aggs.join() !== DEFAULT_AGGS.join()) p.set("agg", q.aggs.join(","));
  const s = p.toString();
  return s ? `?${s}` : "?";
}
