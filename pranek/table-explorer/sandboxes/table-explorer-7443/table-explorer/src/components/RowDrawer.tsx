import { useEffect } from "react";
import type { DatasetConfig, Row } from "../types";
import { getValue } from "../lib/format";
import { CellValue } from "./CellValue";

interface Props {
  ds: DatasetConfig;
  row: Row | null;
  onClose: () => void;
}

export function RowDrawer({ ds, row, onClose }: Props) {
  useEffect(() => {
    if (!row) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [row, onClose]);
  if (!row) return null;
  const titleCol = ds.columns.find((c) => c.key === ds.titleKey)!;
  const title = String(getValue(row, titleCol) ?? "");
  return (
    <>
      <div className="fixed inset-0 bg-black/30 z-20" onClick={onClose} />
      <aside role="dialog" aria-label="Row detail" className="fixed top-0 right-0 bottom-0 z-30 w-[min(480px,100vw)] bg-[var(--surface)] border-l border-[var(--border)] flex flex-col" style={{ boxShadow: "var(--elev-100)" }}>
        <div className="flex items-start gap-3 p-4 border-b border-[var(--border)]">
          <div className="min-w-0 flex-1">
            <div className="text-xs text-[var(--ink-muted)]">{ds.label} · row {row.__i + 1}</div>
            <h2 className="text-base font-semibold break-words">{title || <span className="null">(empty)</span>}</h2>
          </div>
          <button className="btn" onClick={onClose} aria-label="Close drawer">Close</button>
        </div>
        <dl className="flex-1 overflow-auto p-4 m-0 flex flex-col gap-3">
          {ds.columns.map((c) => (
            <div key={c.key}>
              <dt className="text-xs text-[var(--ink-muted)]">
                {c.label} <span className="mono">· {c.type}</span>
              </dt>
              <dd className="m-0 break-words whitespace-pre-wrap">
                <CellValue row={row} col={c} />
              </dd>
            </div>
          ))}
          <div>
            <dt className="text-xs text-[var(--ink-muted)]">Raw JSON</dt>
            <dd className="m-0">
              <pre className="mono text-xs p-3 rounded-md bg-[var(--surface-muted)] overflow-auto max-h-64">
                {JSON.stringify(Object.fromEntries(Object.entries(row).filter(([k]) => k !== "__i")), null, 2)}
              </pre>
            </dd>
          </div>
        </dl>
      </aside>
    </>
  );
}
