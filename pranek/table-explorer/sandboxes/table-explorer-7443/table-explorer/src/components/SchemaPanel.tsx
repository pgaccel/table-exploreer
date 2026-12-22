import type { ColumnStats } from "../types";

interface Props {
  stats: ColumnStats[];
  total: number;
  filtered: number;
  description: string;
}

export function SchemaPanel({ stats, total, filtered, description }: Props) {
  return (
    <div className="flex-1 min-h-0 overflow-auto border border-[var(--border)] rounded-md bg-[var(--surface)]">
      <div className="flex flex-wrap gap-6 p-4 border-b border-[var(--border)]">
        <p className="m-0 text-[var(--ink-muted)] basis-full">{description}</p>
        <Metric label="Rows" value={total.toLocaleString()} />
        <Metric label="Rows in current view" value={filtered.toLocaleString()} />
        <Metric label="Columns" value={String(stats.length)} />
      </div>
      <table className="w-full text-left border-collapse">
        <thead className="sticky top-0 bg-[var(--surface-muted)]">
          <tr className="text-xs uppercase tracking-wide text-[var(--ink-muted)]">
            {["Column", "Type", "Nulls / empty", "Distinct", "Min", "Max", "Mean", "Top values"].map((h) => (
              <th key={h} className="px-3 py-2 font-semibold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {stats.map((s) => (
            <tr key={s.key} className="border-t border-[var(--border)] align-top">
              <td className="px-3 py-2 font-medium">{s.label} <span className="mono text-xs text-[var(--ink-muted)]">{s.key}</span></td>
              <td className="px-3 py-2"><span className="chip">{s.type}</span></td>
              <td className="px-3 py-2 mono">{s.nulls.toLocaleString()} ({total ? ((s.nulls / total) * 100).toFixed(1) : 0}%)</td>
              <td className="px-3 py-2 mono">{s.distinct.toLocaleString()}</td>
              <td className="px-3 py-2 mono">{s.min ?? "—"}</td>
              <td className="px-3 py-2 mono">{s.max ?? "—"}</td>
              <td className="px-3 py-2 mono">{s.mean ?? "—"}</td>
              <td className="px-3 py-2">{s.top?.length ? s.top.map((t) => `${t.value} (${t.count})`).join(", ") : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-[var(--ink-muted)]">{label}</div>
      <div className="text-lg font-semibold">{value}</div>
    </div>
  );
}
