import type { ChangeKind, Durability } from "@/features/storage-trends/types";

/** Presentation-only helpers. Keep formatting out of components and logic. */

/** Groups an exact integer string. Never parses it as a float. */
export function formatExactInteger(value: string): string {
  const negative = value.startsWith("-");
  const digits = negative ? value.slice(1) : value;
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return negative ? `-${grouped}` : grouped;
}

export function formatByteSize(value: string): string {
  const grouped = formatExactInteger(value.startsWith("-") ? value.slice(1) : value);
  const unit = value === "1" || value === "-1" ? "byte" : "bytes";
  return value.startsWith("-") ? `-${grouped} ${unit}` : `${grouped} ${unit}`;
}

export function formatSignedBytes(value: string | null): string {
  if (value === null) return "—";
  if (value === "0") return "0 bytes";
  const sign = value.startsWith("-") ? "" : "+";
  return `${sign}${formatByteSize(value)}`;
}

export function formatStroops(value: string): string {
  return `${formatExactInteger(value)} stroops`;
}

export function formatLedgerSeq(value: string): string {
  return `Ledger ${formatExactInteger(value)}`;
}

export function formatDurability(value: Durability): string {
  return value === "persistent" ? "Persistent" : "Temporary";
}

export function formatChangeKind(kind: ChangeKind): string {
  switch (kind) {
    case "resized":
      return "Resized";
    case "newly_observed":
      return "Newly observed";
    case "removed":
      return "Removed";
    case "unchanged":
      return "Unchanged";
    case "unknown_absence":
      return "Unknown absence";
    case "unknown_appearance":
      return "Unknown appearance";
  }
}

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match
  );
}

/** HTML id fragment derived from a JSON path. Brackets are not valid in ids. */
export function anchorId(path: string): string {
  return `src-${path.replace(/[^A-Za-z0-9_-]+/g, "-").replace(/-+$/g, "")}`;
}

export function changeTone(kind: ChangeKind): "muted" | "warning" | "success" | "danger" | "info" {
  switch (kind) {
    case "resized":
      return "warning";
    case "newly_observed":
      return "success";
    case "removed":
      return "danger";
    case "unchanged":
      return "muted";
    default:
      return "info";
  }
}
