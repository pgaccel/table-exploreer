import type { DatasetConfig } from "../types";
import users from "../../data/users.json";

export const usersDataset: DatasetConfig = {
  id: "users",
  label: "Users",
  description: "Account profiles with roles, last-seen dates and nested tags.",
  rows: users,
  titleKey: "name",
  columns: [
    { key: "id", label: "ID", type: "number", width: 90, format: (v) => String(v ?? "") },
    { key: "name", label: "Name", type: "string", width: 220 },
    { key: "email", label: "Email", type: "string", width: 230 },
    { key: "role", label: "Role", type: "enum", width: 120 },
    { key: "active", label: "Active", type: "boolean", width: 100 },
    { key: "lifetime_value", label: "Lifetime value", type: "number", width: 170 },
    { key: "last_seen", label: "Last seen", type: "date", width: 180 },
    { key: "created_at", label: "Created", type: "date", width: 180 },
    { key: "tags", label: "Tags", type: "tags", width: 240, sortable: false },
    { key: "city", label: "City", type: "string", path: "profile.city", width: 140 },
    { key: "locale", label: "Locale", type: "enum", path: "profile.locale", width: 110 },
  ],
};
