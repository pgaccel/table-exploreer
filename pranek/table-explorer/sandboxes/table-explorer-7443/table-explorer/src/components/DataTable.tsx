import { useRef } from "react";
import { flexRender, getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import type { DatasetConfig, Row, SortSpec } from "../types";
import { getValue } from "../lib/format";
import { CellValue, isNumeric } from "./CellValue";

const ROW_H = 36;
const SEL_W = 44;

interface Props {
  ds: DatasetConfig;
  rows: Row[];
  sort: SortSpec[];
  onSort: (key: string, multi: boolean) => void;
  selected: Set<number>;
  onToggle: (i: number) => void;
  onToggleAll: (on: boolean) => void;
  activeRow: number | null;
  onOpen: (i: number) => void;
}

export function DataTable({ ds, rows, sort, onSort, selected, onToggle, onToggleAll, activeRow, onOpen }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const columns: ColumnDef<Row>[] = ds.columns.map((c) => ({
    id: c.key,
    header: c.label,
    size: c.width ?? 150,
    accessorFn: (r) => getValue(r, c),
    cell: (ctx) => <CellValue row={ctx.row.original} col={c} />,
  }));
  const table = useReactTable({ data: rows, columns, getCoreRowModel: getCoreRowModel(), getRowId: (r) => String(r.__i) });
  const tableRows = table.getRowModel().rows;
  const virt = useVirtualizer({ count: tableRows.length, getScrollElement: () => scroller.current, estimateSize: () => ROW_H, overscan: 12 });
  const width = SEL_W + ds.columns.reduce((a, c) => a + (c.width ?? 150), 0);
  const allOn = rows.length > 0 && rows.every((r) => selected.has(r.__i));

  return (
    <div ref={scroller} className="flex-1 min-h-0 overflow-auto border border-[var(--border)] rounded-md bg-[var(--surface)]" data-testid="table-scroll">
      <div style={{ width, minWidth: "100%" }}>
        <div className="sticky top-0 z-10 flex bg-[var(--surface-muted)] border-b border-[var(--border)]" style={{ height: ROW_H }} role="row">
          <label className="sticky left-0 z-10 flex items-center justify-center bg-[var(--surface-muted)]" style={{ width: SEL_W }}>
            <input type="checkbox" aria-label="Select all rows on page" checked={allOn} onChange={(e) => onToggleAll(e.target.checked)} />
          </label>
          {table.getHeaderGroups()[0].headers.map((h, i) => {
            const c = ds.columns[i];
            const idx = sort.findIndex((s) => s.key === c.key);
            const canSort = c.sortable !== false;
            return (
              <button
                key={h.id}
                disabled={!canSort}
                onClick={(e) => onSort(c.key, e.shiftKey)}
                title={canSort ? "Click to sort, Shift+click to add a secondary sort" : undefined}
                className={`cell flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)] ${isNumeric(c) ? "justify-end" : ""} ${canSort ? "cursor-pointer hover:text-[var(--ink)]" : "cursor-default"}`}
                style={{ width: c.width ?? 150 }}
              >
                <span className="truncate">{flexRender(h.column.columnDef.header, h.getContext())}</span>
                {idx >= 0 && (
                  <span className="text-[var(--primary)]">
                    {sort[idx].dir === "asc" ? "▲" : "▼"}
                    {sort.length > 1 ? idx + 1 : ""}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {rows.length === 0 && <div className="p-8 text-center text-[var(--ink-muted)]">No rows match the current search and filters.</div>}
        <div style={{ height: virt.getTotalSize(), position: "relative" }}>
          {virt.getVirtualItems().map((v) => {
            const r = tableRows[v.index];
            const i = r.original.__i;
            const on = selected.has(i);
            return (
              <div
                key={r.id}
                role="row"
                onClick={() => onOpen(i)}
                className={`absolute left-0 flex items-center border-b border-[var(--border)] cursor-pointer hover:bg-[var(--surface-muted)] ${activeRow === i ? "bg-[var(--primary-soft)]" : on ? "bg-[var(--primary-soft)]" : ""}`}
                style={{ top: 0, height: ROW_H, width: "100%", transform: `translateY(${v.start}px)` }}
              >
                <label className="sticky left-0 flex items-center justify-center h-full bg-inherit" style={{ width: SEL_W }} onClick={(e) => e.stopPropagation()}>
                  <input type="checkbox" aria-label={`Select row ${i + 1}`} checked={on} onChange={() => onToggle(i)} />
                </label>
                {r.getVisibleCells().map((cell, ci) => {
                  const c = ds.columns[ci];
                  return (
                    <div key={cell.id} className={`cell ${isNumeric(c) ? "text-right" : ""}`} style={{ width: c.width ?? 150 }}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
