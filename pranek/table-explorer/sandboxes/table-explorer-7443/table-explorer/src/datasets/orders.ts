import type { DatasetConfig } from "../types";
import orders from "../../data/orders.json";

export const ordersDataset: DatasetConfig = {
  id: "orders",
  label: "Orders",
  description: "E-commerce orders with statuses, totals, timestamps and a nullable coupon code.",
  rows: orders,
  titleKey: "order_number",
  columns: [
    { key: "id", label: "ID", type: "number", width: 90, format: (v) => String(v ?? "") },
    { key: "order_number", label: "Order #", type: "string", width: 130 },
    { key: "customer_name", label: "Customer", type: "string", width: 200 },
    { key: "email", label: "Email", type: "string", width: 220 },
    { key: "status", label: "Status", type: "enum", width: 120 },
    { key: "total", label: "Total", type: "currency", currencyKey: "currency", width: 160 },
    { key: "currency", label: "Cur.", type: "enum", width: 80, sortable: false },
    { key: "items_count", label: "Items", type: "number", width: 110 },
    { key: "coupon_code", label: "Coupon", type: "string", width: 130 },
    { key: "country", label: "Country", type: "enum", width: 100 },
    { key: "notes", label: "Notes", type: "string", width: 260, sortable: false },
    { key: "created_at", label: "Created", type: "date", width: 180 },
    { key: "shipped_at", label: "Shipped", type: "date", width: 180 },
  ],
};
