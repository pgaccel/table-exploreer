import type { ColumnConfig, Row } from "../types";
import { Badge } from "./Badge";
import { emptyLabel, formatCell, getValue, isEmpty } from "../lib/format";

export const isNumeric = (c: ColumnConfig) => c.type === "number" || c.type === "currency";

export function CellValue({ row, col }: { row: Row; col: ColumnConfig }) {
  const v = getValue(row, col);
  if (isEmpty(v) && !col.format) return <span className="null">{emptyLabel(v)}</span>;
  if (col.type === "tags" && Array.isArray(v)) {
    return (
      <>
        {v.map((t, i) => (
          <span className="chip" key={i}>
            {String(t)}
          </span>
        ))}
      </>
    );
  }
  if (col.type === "enum") return <Badge value={formatCell(row, col)} />;
  if (col.type === "boolean") {
    return <span style={{ color: v ? "var(--success)" : "var(--ink-muted)" }}>{formatCell(row, col)}</span>;
  }
  if (typeof v === "number" && isNumeric(col) && col.key !== "id") {
    if (v < 0) return <span className="mono hl-neg" title="Negative value">{formatCell(row, col)}</span>;
    if (Math.abs(v) >= 100000) return <span className="mono hl-big" title="Very large value">{formatCell(row, col)}</span>;
  }
  return <span className={isNumeric(col) || col.type === "date" ? "mono" : ""}>{formatCell(row, col)}</span>;
}
