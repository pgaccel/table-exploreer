import { PAGE_SIZES } from "../lib/url";

interface Props {
  page: number;
  pageCount: number;
  size: number;
  total: number;
  onPage: (p: number) => void;
  onSize: (s: number) => void;
}

export function Pagination({ page, pageCount, size, total, onPage, onSize }: Props) {
  const start = size === 0 ? (total ? 1 : 0) : (page - 1) * size + 1;
  const end = size === 0 ? total : Math.min(total, page * size);
  return (
    <div className="flex items-center gap-3 text-[13px] text-[var(--ink-muted)] flex-wrap">
      <span>
        {start.toLocaleString()}–{end.toLocaleString()} of {total.toLocaleString()}
      </span>
      <label className="flex items-center gap-2">
        Rows
        <select className="field" value={size} onChange={(e) => onSize(Number(e.target.value))} aria-label="Rows per page">
          {PAGE_SIZES.map((s) => (
            <option key={s} value={s}>
              {s === 0 ? "All (scroll)" : s}
            </option>
          ))}
        </select>
      </label>
      {size !== 0 && (
        <div className="flex items-center gap-1 ml-auto">
          <button className="btn" onClick={() => onPage(1)} disabled={page <= 1} aria-label="First page">«</button>
          <button className="btn" onClick={() => onPage(page - 1)} disabled={page <= 1}>Prev</button>
          <span className="px-2">
            Page {page} / {pageCount}
          </span>
          <button className="btn" onClick={() => onPage(page + 1)} disabled={page >= pageCount}>Next</button>
          <button className="btn" onClick={() => onPage(pageCount)} disabled={page >= pageCount} aria-label="Last page">»</button>
        </div>
      )}
    </div>
  );
}
