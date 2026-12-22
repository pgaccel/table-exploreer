import { useDeferredValue, useMemo } from "react";
import type { QueryState } from "../types";
import { getDataset, getRows } from "../datasets";
import { applyQuery } from "../lib/query";
import { computeStats } from "../lib/stats";

export function useDatasetView(q: QueryState) {
  const ds = getDataset(q.ds);
  const all = useMemo(() => getRows(ds), [ds]);
  const deferred = useDeferredValue(q);
  const filtered = useMemo(() => applyQuery(ds, all, deferred), [ds, all, deferred]);
  const stats = useMemo(() => computeStats(all, ds.columns), [ds, all]);

  const pageCount = q.size === 0 ? 1 : Math.max(1, Math.ceil(filtered.length / q.size));
  const page = Math.min(q.page, pageCount);
  const pageRows = useMemo(
    () => (q.size === 0 ? filtered : filtered.slice((page - 1) * q.size, page * q.size)),
    [filtered, q.size, page],
  );
  return { ds, all, filtered, pageRows, pageCount, page, stats, pending: deferred !== q };
}
