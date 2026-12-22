const PALETTE = 8;
const FIXED: Record<string, number> = {
  active: 0, paid: 0, delivered: 0, shipped: 0, admin: 4,
  pending: 1, processing: 1, cancelled: 2, canceled: 2, refunded: 2, failed: 2,
};

export function badgeIndex(value: string): number {
  const k = value.toLowerCase();
  if (k in FIXED) return FIXED[k];
  let h = 0;
  for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0;
  return h % PALETTE;
}

export function Badge({ value }: { value: string }) {
  return <span className={`badge badge-${badgeIndex(value)}`}>{value}</span>;
}
