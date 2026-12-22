import { useMemo, useState } from "react";
import type { AggFn, DatasetConfig, Row } from "../types";
import { aggHeaders, aggregate, buildGroups, fmtAgg, type GroupNode } from "../lib/group";
import { CellValue } from "./CellValue";
import { Badge } from "./Badge";

const ROW_CAP = 100;

interface Props {
  ds: DatasetConfig;
  rows: Row[];
  group: string[];
  aggs: AggFn[];
  onOpen: (i: number) => void;
}

export function GroupedView({ ds, rows, group, aggs, onOpen }: Props) {
  const nodes = useMemo(() => buildGroups(rows, ds.columns, group), [rows, ds, group]);
  const heads = useMemo(() => aggHeaders(ds.columns, aggs), [ds, aggs]);
  const [open, setOpen] = useState<Set<string>>(new Set());
  const toggle = (id: string) => setOpen((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const visible = ds.columns.slice(0, 6);

  const renderNode = (n: GroupNode): React.ReactNode => {
    const isOpen = open.has(n.id);
    return (
      <div key={n.id}>
        <div className="flex items-center gap-4 border-b border-[var(--border)] px-3 py-2 text-[13px] hover:bg-[var(--surface-2,transparent)]" style={{ paddingLeft: 12 + n.level * 20 }}>
          <button className="flex items-center gap-2 font-medium min-w-[220px] text-left" aria-expanded={isOpen} onClick={() => toggle(n.id)}>
            <span aria-hidden>{isOpen ? "▾" : "▸"}</span>
            <span>{ds.columns.find((c) => c.key === n.key)?.label}: {ds.columns.find((c) => c.key === n.key)?.type === "enum" && n.label && n.label !== "null" && n.label !== "empty" ? <Badge value={n.label} /> : n.label}</span>
            <span className="text-[var(--ink-muted)] font-normal">({n.rows.length})</span>
          </button>
          {heads.map((h) => (
            <span key={h.fn + h.col.key} className="whitespace-nowrap tabular-nums" title={`${h.fn} of ${h.col.label}`}>
              <span className="text-[var(--ink-muted)]">{h.fn} {h.col.label}: </span>
              {fmtAgg(h.col, h.fn, aggregate(n.rows, h.col)) || "–"}
            </span>
          ))}
        </div>
        {isOpen && (n.children ? n.children.map(renderNode) : (
          <div style={{ paddingLeft: 32 + n.level * 20 }} className="overflow-x-auto">
            <table className="text-[12px] w-full">
              <thead><tr>{visible.map((c) => <th key={c.key} className="text-left px-2 py-1 text-[var(--ink-muted)] font-medium">{c.label}</th>)}</tr></thead>
              <tbody>
                {n.rows.slice(0, ROW_CAP).map((r) => (
                  <tr key={r.__i} className="cursor-pointer hover:underline" onClick={() => onOpen(r.__i)}>
                    {visible.map((c) => <td key={c.key} className="px-2 py-1 whitespace-nowrap"><CellValue row={r} col={c} /></td>)}
                  </tr>
                ))}
              </tbody>
            </table>
            {n.rows.length > ROW_CAP && <div className="px-2 py-1 text-[12px] text-[var(--ink-muted)]">Showing first {ROW_CAP} of {n.rows.length} rows</div>}
          </div>
        ))}
      </div>
    );
  };

  const all: string[] = [];
  const collect = (ns: GroupNode[]) => ns.forEach((n) => { all.push(n.id); if (n.children) collect(n.children); });
  collect(nodes);

  return (
    <div className="flex-1 min-h-0 overflow-auto border border-[var(--border)] rounded-md bg-[var(--surface)]" data-testid="grouped-view">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-[var(--border)] text-[13px]">
        <span>{nodes.length} group{nodes.length === 1 ? "" : "s"}</span>
        <button className="btn" onClick={() => setOpen(new Set(all))}>Expand all</button>
        <button className="btn" onClick={() => setOpen(new Set())}>Collapse all</button>
      </div>
      {nodes.length === 0 ? <div className="p-6 text-[var(--ink-muted)]">No rows match the current search and filters.</div> : nodes.map(renderNode)}
    </div>
  );
}
