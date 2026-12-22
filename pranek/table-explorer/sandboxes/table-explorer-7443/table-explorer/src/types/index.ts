export type ColumnType = "string" | "number" | "currency" | "date" | "boolean" | "enum" | "tags";

export type Row = Record<string, unknown> & { __i: number };

export interface ColumnConfig {
  key: string;
  label: string;
  type: ColumnType;
  /** dotted path for nested values, defaults to key */
  path?: string;
  width?: number;
  sortable?: boolean;
  filterable?: boolean;
  /** for enum columns: fixed option list (otherwise derived from data) */
  options?: string[];
  /** name of the column holding the currency code, for type "currency" */
  currencyKey?: string;
  /** custom display formatter, receives raw value and the row */
  format?: (value: unknown, row: Row) => string;
}

export interface DatasetConfig {
  id: string;
  label: string;
  description: string;
  /** raw fixture rows */
  rows: Record<string, unknown>[];
  columns: ColumnConfig[];
  /** column whose value titles the row drawer */
  titleKey: string;
}

export interface SortSpec {
  key: string;
  dir: "asc" | "desc";
}

export interface QueryState {
  ds: string;
  q: string;
  sort: SortSpec[];
  filters: Record<string, string>;
  page: number;
  /** 0 means "all rows" (virtualized scrolling) */
  size: number;
  row: number | null;
  /** column keys to group by, in order */
  group: string[];
  /** aggregate functions shown per group */
  aggs: AggFn[];
}

export type AggFn = "count" | "sum" | "avg" | "min" | "max";

export interface ColumnStats {
  key: string;
  label: string;
  type: ColumnType;
  nulls: number;
  distinct: number;
  min?: string;
  max?: string;
  mean?: string;
  top?: { value: string; count: number }[];
}
