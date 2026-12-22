import type { ColumnConfig, ColumnStats, Row } from "../types";
import { formatDate, getValue, isEmpty } from "./format";

export function computeStats(rows: Row[], cols: ColumnConfig[]): ColumnStats[] {
  return cols.map((col) => {
    const counts = new Map<string, number>();
    let nulls = 0;
    let min: number | string | undefined;
    let max: number | string | undefined;
    let sum = 0;
    let n = 0;
    for (const r of rows) {
      const v = getValue(r, col);
      if (isEmpty(v)) {
        nulls++;
        continue;
      }
      const items = Array.isArray(v) ? v.map(String) : [String(v)];
      for (const it of items) counts.set(it, (counts.get(it) ?? 0) + 1);
      if (col.type === "number" || col.type === "currency") {
        const x = v as number;
        sum += x;
        n++;
        if (min === undefined || x < (min as number)) min = x;
        if (max === undefined || x > (max as number)) max = x;
      } else if (col.type === "date") {
        const s = String(v);
        if (min === undefined || s < (min as string)) min = s;
        if (max === undefined || s > (max as string)) max = s;
      }
    }
    const fmt = (x: number | string | undefined) =>
      x === undefined ? undefined : col.type === "date" ? formatDate(x) : typeof x === "number" ? x.toLocaleString("en-US", { maximumFractionDigits: 2 }) : x;
    const top = [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([value, count]) => ({ value: value.length > 24 ? value.slice(0, 24) + "…" : value, count }));
    return {
      key: col.key,
      label: col.label,
      type: col.type,
      nulls,
      distinct: counts.size,
      min: fmt(min),
      max: fmt(max),
      mean: n ? fmt(sum / n) : undefined,
      top: col.type === "enum" || col.type === "boolean" || col.type === "tags" || col.type === "string" ? top : undefined,
    };
  });
}
