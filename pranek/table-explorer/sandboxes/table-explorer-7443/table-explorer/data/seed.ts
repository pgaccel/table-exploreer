/**
 * Deterministic seed generator.
 * Usage: npx tsx data/seed.ts [rows=1000] [seed=42]
 * Writes data/orders.json and data/users.json (hand-written edge cases first, then generated rows).
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { ordersEdgeCases, usersEdgeCases } from "./edge-cases.ts";

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const first = ["Ava", "Liam", "Noor", "Zoë", "Mateo", "Aiko", "Søren", "Priya", "Jürgen", "Chloé", "Omar", "Ines", "李雷", "Ольга", "José"];
const last = ["Smith", "Nguyen", "O'Brien", "García", "Müller", "Kowalski", "Tanaka", "Haddad", "Singh", "Rossi", "王", "Иванова", "Åberg"];
const statuses = ["pending", "paid", "shipped", "delivered", "cancelled", "refunded"];
const currencies = ["USD", "EUR", "GBP", "JPY", "INR", "BRL"];
const countries = ["US", "DE", "GB", "JP", "IN", "BR", "FR", "SE", "CN", "RU"];
const roles = ["admin", "editor", "viewer", "billing", "support"];
const tagPool = ["beta", "vip", "newsletter", "churn-risk", "enterprise", "trial", "partner", "émigré", "🔥hot"];
const cities = ["Berlin", "Tokyo", "São Paulo", "Mumbai", "Austin", "Zürich", "Москва", "北京", "Lagos"];
const lorem = "Customer requested gift wrapping and a handwritten note; delivery window is flexible but must avoid weekends. ";

type Rng = () => number;
const pick = <T,>(r: Rng, xs: T[]): T => xs[Math.floor(r() * xs.length)];
const iso = (ms: number) => new Date(ms).toISOString();
const BASE = Date.UTC(2023, 0, 1);
const SPAN = 1000 * 60 * 60 * 24 * 700;

export function generateOrders(rows: number, seed: number) {
  const r = mulberry32(seed);
  const out: Record<string, unknown>[] = [];
  for (let i = 0; i < rows; i++) {
    const created = BASE + Math.floor(r() * SPAN);
    const status = pick(r, statuses);
    const cur = pick(r, currencies);
    const name = `${pick(r, first)} ${pick(r, last)}`;
    const big = r() < 0.01;
    out.push({
      id: 10000 + i,
      order_number: `ORD-${String(Math.floor(r() * 900000) + 100000)}`,
      customer_name: name,
      email: r() < 0.03 ? null : `user${Math.floor(r() * 5000)}@example.com`,
      status,
      total: big ? Math.round(r() * 9e9) / 100 + 1e7 : Math.round(r() * 250000) / 100,
      currency: cur,
      items_count: Math.floor(r() * 12) + 1,
      coupon_code: r() < 0.65 ? null : r() < 0.05 ? "" : `SAVE${Math.floor(r() * 50)}`,
      country: pick(r, countries),
      notes: r() < 0.7 ? null : r() < 0.1 ? lorem.repeat(1 + Math.floor(r() * 6)).trim() : "",
      created_at: iso(created),
      shipped_at: ["shipped", "delivered"].includes(status) ? iso(created + 864e5 * (1 + r() * 5)) : null,
    });
  }
  return [...ordersEdgeCases, ...out];
}

export function generateUsers(rows: number, seed: number) {
  const r = mulberry32(seed + 1);
  const out: Record<string, unknown>[] = [];
  for (let i = 0; i < rows; i++) {
    const n = Math.floor(r() * 4);
    const tags = Array.from({ length: n }, () => pick(r, tagPool));
    out.push({
      id: 5000 + i,
      name: `${pick(r, first)} ${pick(r, last)}`,
      email: r() < 0.02 ? "" : `member${i}@example.org`,
      role: pick(r, roles),
      active: r() > 0.2,
      lifetime_value: r() < 0.02 ? null : Math.round(r() * 1e6) / 100,
      last_seen: r() < 0.1 ? null : iso(BASE + Math.floor(r() * SPAN)),
      created_at: iso(BASE - Math.floor(r() * 1e11)),
      tags: [...new Set(tags)],
      profile: { city: r() < 0.1 ? null : pick(r, cities), locale: pick(r, ["en-US", "de-DE", "ja-JP", "pt-BR", "ru-RU"]) },
    });
  }
  return [...usersEdgeCases, ...out];
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const rows = Number(process.argv[2] ?? 1000);
  const seed = Number(process.argv[3] ?? 42);
  const dir = dirname(fileURLToPath(import.meta.url));
  writeFileSync(join(dir, "orders.json"), JSON.stringify(generateOrders(rows, seed), null, 1) + "\n");
  writeFileSync(join(dir, "users.json"), JSON.stringify(generateUsers(rows, seed), null, 1) + "\n");
  console.log(`wrote ${rows} generated rows per dataset (+ edge cases), seed ${seed}`);
}
