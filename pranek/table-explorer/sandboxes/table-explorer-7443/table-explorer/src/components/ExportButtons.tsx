import type { DatasetConfig, Row } from "../types";
import { download, toCsv, toJson } from "../lib/export";

interface Props {
  ds: DatasetConfig;
  rows: Row[];
}

export function ExportButtons({ ds, rows }: Props) {
  const run = (kind: "csv" | "json") => {
    const stamp = new Date().toISOString().slice(0, 10);
    if (kind === "csv") download(`${ds.id}-${stamp}.csv`, toCsv(rows, ds.columns), "text/csv;charset=utf-8");
    else download(`${ds.id}-${stamp}.json`, toJson(rows, ds.columns), "application/json");
  };
  return (
    <div className="flex gap-2">
      <button className="btn" onClick={() => run("csv")} title={`Download ${rows.length} filtered rows as CSV`}>Export CSV</button>
      <button className="btn" onClick={() => run("json")} title={`Download ${rows.length} filtered rows as JSON`}>Export JSON</button>
    </div>
  );
}
