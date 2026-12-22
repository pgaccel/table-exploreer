import type { DatasetConfig, Row } from "../types";
import { ordersDataset } from "./orders";
import { usersDataset } from "./users";

/** Register a new dataset here: add a fixture, a config file, and list it below. */
export const datasets: DatasetConfig[] = [ordersDataset, usersDataset];

export function getDataset(id: string): DatasetConfig {
  return datasets.find((d) => d.id === id) ?? datasets[0];
}

const cache = new Map<string, Row[]>();

/** Rows with a stable internal index (`__i`) so duplicate records stay distinct. */
export function getRows(ds: DatasetConfig): Row[] {
  let rows = cache.get(ds.id);
  if (!rows) {
    rows = ds.rows.map((r, i) => ({ ...r, __i: i }) as Row);
    cache.set(ds.id, rows);
  }
  return rows;
}
