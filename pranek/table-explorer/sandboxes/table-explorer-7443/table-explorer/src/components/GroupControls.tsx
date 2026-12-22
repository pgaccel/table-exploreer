import type { AggFn, DatasetConfig } from "../types";
import { AGG_FNS } from "../lib/url";

interface Props {
  ds: DatasetConfig;
  group: string[];
  aggs: AggFn[];
  onGroup: (g: string[]) => void;
  onAggs: (a: AggFn[]) => void;
}

export function GroupControls({ ds, group, aggs, onGroup, onAggs }: Props) {
  const set = (i: number, key: string) => {
    const next = [...group];
    if (key) next[i] = key; else next.splice(i, 1);
    onGroup([...new Set(next)]);
  };
  const sel = (i: number) => (
    <select key={i} className="field" aria-label={`Group by level ${i + 1}`} value={group[i] ?? ""} onChange={(e) => set(i, e.target.value)}>
      <option value="">{i === 0 ? "No grouping" : "Then by…"}</option>
      {ds.columns.filter((c) => c.key === group[i] || !group.includes(c.key)).map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
    </select>
  );
  return (
    <div className="flex flex-wrap items-center gap-2 text-[13px]">
      <span className="text-[var(--ink-muted)]">Group by</span>
      {group.map((_, i) => sel(i))}
      {group.length < 3 && sel(group.length)}
      {group.length > 0 && (
        <>
          <span className="text-[var(--ink-muted)] ml-2">Aggregates</span>
          {AGG_FNS.map((f) => (
            <label key={f} className="flex items-center gap-1">
              <input type="checkbox" checked={aggs.includes(f)} onChange={(e) => onAggs(AGG_FNS.filter((x) => (x === f ? e.target.checked : aggs.includes(x))))} />
              {f}
            </label>
          ))}
        </>
      )}
    </div>
  );
}
