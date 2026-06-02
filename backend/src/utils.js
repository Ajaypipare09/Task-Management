import { idCounters } from "./data.js";

const titleCase = (value) =>
  String(value || "")
    .toLowerCase()
    .split(" ")
    .filter(Boolean)
    .map((chunk) => chunk.charAt(0).toUpperCase() + chunk.slice(1))
    .join(" ");

export const normalizePriority = (input) => {
  const v = String(input || "").toUpperCase();
  if (v === "URGENT") return "Critical";
  if (v === "HIGH") return "High";
  if (v === "MEDIUM") return "Medium";
  if (v === "LOW") return "Low";
  return titleCase(input || "Medium");
};

export const normalizeStatus = (input) => {
  const v = String(input || "").toUpperCase();
  if (v === "PENDING") return "Pending";
  if (v === "IN_PROGRESS") return "In Progress";
  if (v === "COMPLETED") return "Completed";
  if (v === "OVERDUE") return "Overdue";
  if (v === "ON_HOLD") return "On Hold";
  return titleCase(input || "Pending");
};

export const nextId = (kind, prefix) => {
  const current = idCounters[kind] ?? 1;
  idCounters[kind] = current + 1;
  return `${prefix}-${current}`;
};

export const findById = (items, id) => items.find((item) => String(item.id) === String(id));

export const removeById = (items, id) => {
  const index = items.findIndex((item) => String(item.id) === String(id));
  if (index === -1) return null;
  const [removed] = items.splice(index, 1);
  return removed;
};

