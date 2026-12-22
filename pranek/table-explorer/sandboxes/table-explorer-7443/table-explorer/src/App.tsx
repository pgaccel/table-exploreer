import { useEffect, useMemo, useState } from "react";
import { datasets } from "./datasets";
import { useQueryState } from "./hooks/useQueryState";
import { useDatasetView } from "./hooks/useDatasetView";
import { Header } from "./components/Header";
import { DataTable } from "./components/DataTable";
import { FilterBar } from "./components/FilterBar";
import { Pagination } from "./components/Pagination";
import { RowDrawer } from "./components/RowDrawer";
import { SchemaPanel } from "./components/SchemaPanel";
import { ExportButtons } from "./components/ExportButtons";
import { GroupControls } from "./components/GroupControls";
import { GroupedView } from "./components/GroupedView";
import { buildGroups, groupsToCsv, groupsToJson } from "./lib/group";
import { download } from "./lib/export";
import { SavedViews } from "./components/SavedViews";
import type { SortSpec } from "./types";

export function App() {
  const [q, update, replace] = useQueryState();
  const { ds, all, filtered, pageRows, pageCount, page, stats, pending } = useDatasetView(q);
  const [tab, setTab] = useState<"data" | "schema">("data");
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const activeFilters = Object.values(q.filters).filter(Boolean).length;
  const [showFilters, setShowFilters] = useState(activeFilters > 0);

  useEffect(() => setSelected(new Set()), [ds.id]);

  const onSort = (key: string, multi: boolean) => {
    const cur = q.sort.find((s) => s.key === key);
    const next: SortSpec | null = !cur ? { key, dir: "asc" } : cur.dir === "asc" ? { key, dir: "desc" } : null;
    if (multi) update({ sort: cur ? q.sort.flatMap((s) => (s.key !== key ? [s] : next ? [next] : [])) : [...q.sort, next!] });
    else update({ sort: next ? [next] : [] });
  };
  const setFilter = (key: string, value: string) => update({ filters: { ...q.filters, [key]: value } });
  const toggle = (i: number) =>
    setSelected((s) => {
      const n = new Set(s);
      n.has(i) ? n.delete(i) : n.add(i);
      return n;
    });
  const toggleAll = (on: boolean) =>
    setSelected((s) => {
      const n = new Set(s);
      pageRows.forEach((r) => (on ? n.add(r.__i) : n.delete(r.__i)));
      return n;
    });
  const openRow = q.row !== null ? all.find((r) => r.__i === q.row) ?? null : null;
  const dirty = q.q !== "" || activeFilters > 0 || q.sort.length > 0;
  const exportRows = selected.size ? filtered.filter((r) => selected.has(r.__i)) : filtered;

  const grouped = q.group.length > 0;
  const groupNodes = useMemo(() => (grouped ? buildGroups(filtered, ds.columns, q.group) : []), [grouped, filtered, ds, q.group]);
  const exportGrouped = (kind: "csv" | "json") => {
    const stamp = new Date().toISOString().slice(0, 10);
    const name = `${ds.id}-grouped-${stamp}`;
    if (kind === "csv") download(`${name}.csv`, groupsToCsv(groupNodes, ds.columns, q.group, q.aggs), "text/csv;charset=utf-8");
    else download(`${name}.json`, groupsToJson(groupNodes, ds.columns, q.group, q.aggs), "application/json");
  };

  return (
    <div className="h-full flex flex-col">
      <Header />
      <main className="flex-1 min-h-0 flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1" role="tablist" aria-label="Datasets">
            {datasets.map((d) => (
              <button key={d.id} role="tab" aria-selected={d.id === ds.id} className={`btn ${d.id === ds.id ? "active" : ""}`} onClick={() => update({ ds: d.id })}>
                {d.label}
              </button>
            ))}
          </div>
          <input className="field w-64" type="search" placeholder="Search all columns…" aria-label="Search" value={q.q} onChange={(e) => update({ q: e.target.value })} />
          <button className="btn" aria-pressed={showFilters} onClick={() => setShowFilters((v) => !v)}>
            Filters{activeFilters ? ` (${activeFilters})` : ""}
          </button>
          {dirty && (
            <button className="btn" onClick={() => update({ q: "", filters: {}, sort: [] })}>Reset</button>
          )}
          <SavedViews q={q} onApply={replace} />
          <div className="flex gap-1 ml-auto" role="tablist" aria-label="View">
            <button role="tab" aria-selected={tab === "data"} className={`btn ${tab === "data" ? "active" : ""}`} onClick={() => setTab("data")}>Data</button>
            <button role="tab" aria-selected={tab === "schema"} className={`btn ${tab === "schema" ? "active" : ""}`} onClick={() => setTab("schema")}>Schema &amp; stats</button>
          </div>
          {grouped && tab === "data" ? (
            <div className="flex gap-2">
              <button className="btn" onClick={() => exportGrouped("csv")} title="Download grouped view as CSV">Export CSV</button>
              <button className="btn" onClick={() => exportGrouped("json")} title="Download grouped view as JSON">Export JSON</button>
            </div>
          ) : (
            <ExportButtons ds={ds} rows={exportRows} />
          )}
        </div>
        <div className="text-[13px] text-[var(--ink-muted)]" aria-live="polite">
          {pending ? "Updating…" : `${filtered.length.toLocaleString()} of ${all.length.toLocaleString()} rows`}
          {selected.size > 0 && ` · ${selected.size} selected (export uses selected rows)`}
          {selected.size > 0 && (
            <button className="ml-2 underline text-[var(--primary)]" onClick={() => setSelected(new Set())}>clear selection</button>
          )}
          {q.sort.length > 1 && " · multi-column sort"}
        </div>
        <GroupControls ds={ds} group={q.group} aggs={q.aggs} onGroup={(g) => update({ group: g })} onAggs={(a) => update({ aggs: a })} />
        {showFilters && <FilterBar columns={ds.columns} rows={all} filters={q.filters} onChange={setFilter} />}
        {tab === "data" && grouped ? (
          <GroupedView ds={ds} rows={filtered} group={q.group} aggs={q.aggs} onOpen={(i) => update({ row: i })} />
        ) : tab === "data" ? (
          <>
            <DataTable ds={ds} rows={pageRows} sort={q.sort} onSort={onSort} selected={selected} onToggle={toggle} onToggleAll={toggleAll} activeRow={q.row} onOpen={(i) => update({ row: i })} />
            <Pagination page={page} pageCount={pageCount} size={q.size} total={filtered.length} onPage={(p) => update({ page: p })} onSize={(s) => update({ size: s })} />
          </>
        ) : (
          <SchemaPanel stats={stats} total={all.length} filtered={filtered.length} description={ds.description} />
        )}
      </main>
      <RowDrawer ds={ds} row={openRow} onClose={() => update({ row: null })} />
    </div>
  );
}
