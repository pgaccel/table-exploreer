/** Hand-written edge-case rows prepended to the generated fixtures. */
const long = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. ".repeat(20).trim();

export const ordersEdgeCases: Record<string, unknown>[] = [
  { id: 1, order_number: "ORD-000001", customer_name: "Zoë “Quote” O'Brien-Müller", email: "zoe@example.com", status: "paid", total: 0, currency: "USD", items_count: 1, coupon_code: null, country: "US", notes: long, created_at: "1970-01-01T00:00:00.000Z", shipped_at: null },
  { id: 2, order_number: "ORD-000002", customer_name: "李雷 王", email: null, status: "delivered", total: 9007199254740991, currency: "JPY", items_count: 2147483647, coupon_code: "", country: "CN", notes: "", created_at: "2038-01-19T03:14:07.000Z", shipped_at: "2038-01-19T03:14:08.000Z" },
  { id: 3, order_number: "ORD-000003", customer_name: "", email: "empty-name@example.com", status: "refunded", total: -49.99, currency: "EUR", items_count: 0, coupon_code: "ÜBER-10%", country: "DE", notes: "emoji 🚀🎉 and RTL: مرحبا بالعالم", created_at: "2024-02-29T23:59:59.999Z", shipped_at: "2024-03-01T00:00:00.000Z" },
  { id: 4, order_number: "ORD-000004", customer_name: "Duplicate Dan", email: "dan@example.com", status: "pending", total: 19.99, currency: "GBP", items_count: 1, coupon_code: null, country: "GB", notes: null, created_at: "2024-06-15T12:00:00.000Z", shipped_at: null },
  { id: 5, order_number: "ORD-000004", customer_name: "Duplicate Dan", email: "dan@example.com", status: "pending", total: 19.99, currency: "GBP", items_count: 1, coupon_code: null, country: "GB", notes: null, created_at: "2024-06-15T12:00:00.000Z", shipped_at: null },
  { id: 6, order_number: "ORD-000006", customer_name: "Boundary Bea", email: "bea@example.com", status: "cancelled", total: 1234567890123.45, currency: "INR", items_count: 3, coupon_code: "SAVE99", country: "IN", notes: "year-end", created_at: "2023-12-31T23:59:59.000Z", shipped_at: null },
];

export const usersEdgeCases: Record<string, unknown>[] = [
  { id: 1, name: "Zoë “Quote” O'Brien-Müller", email: "zoe@example.com", role: "admin", active: true, lifetime_value: 0, last_seen: "1970-01-01T00:00:00.000Z", created_at: "2000-01-01T00:00:00.000Z", tags: [], profile: { city: "Zürich", locale: "de-CH" } },
  { id: 2, name: "李雷", email: "", role: "viewer", active: false, lifetime_value: null, last_seen: null, created_at: "2024-02-29T23:59:59.999Z", tags: ["🔥hot", "émigré", "vip"], profile: { city: null, locale: "zh-CN" } },
  { id: 3, name: long.slice(0, 220), email: "long-name@example.com", role: "editor", active: true, lifetime_value: 9007199254740991, last_seen: "2038-01-19T03:14:07.000Z", created_at: "2023-01-01T00:00:00.000Z", tags: ["a-very-long-tag-name-that-keeps-going-and-going", "beta"], profile: { city: "Москва", locale: "ru-RU" } },
  { id: 4, name: "Duplicate Dee", email: "dee@example.com", role: "support", active: true, lifetime_value: 42.5, last_seen: "2024-06-15T12:00:00.000Z", created_at: "2024-01-01T00:00:00.000Z", tags: ["trial"], profile: { city: "Austin", locale: "en-US" } },
  { id: 5, name: "Duplicate Dee", email: "dee@example.com", role: "support", active: true, lifetime_value: 42.5, last_seen: "2024-06-15T12:00:00.000Z", created_at: "2024-01-01T00:00:00.000Z", tags: ["trial"], profile: { city: "Austin", locale: "en-US" } },
];
