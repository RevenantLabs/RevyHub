import type {
  CaptureStatus,
  DeltaStatus,
  IntegerKind,
  TypedValue
} from "@/features/return-value-diff/types";

const INTEGER_KINDS = new Set<IntegerKind>([
  "u32",
  "i32",
  "u64",
  "i64",
  "u128",
  "i128",
  "u256",
  "i256",
  "timepoint",
  "duration"
]);

/** Presentation-only helpers. Keep formatting out of components and logic. */

export function formatTypedValue(value: TypedValue | null): string {
  if (!value) return "—";
  switch (value.kind) {
    case "bool":
      return value.value ? "true" : "false";
    case "void":
      return "void";
    case "bytes":
      return value.hex ? `0x${value.hex}` : "0x";
    case "string":
    case "symbol":
    case "address":
      return value.value;
    case "error":
      return value.code;
    case "vec":
      return `vec[${value.items.length}]`;
    case "map":
      return `map{${value.entries.length}}`;
    case "unsupported":
      return value.typeName;
    default:
      return INTEGER_KINDS.has(value.kind as IntegerKind) ? value.value : "—";
  }
}

export function formatTypedLabel(value: TypedValue | null): string {
  if (!value) return "—";
  if (value.kind === "unsupported") return `${value.typeName} (unsupported)`;
  if (value.kind === "vec" || value.kind === "map" || value.kind === "void") {
    return `${value.kind} ${formatTypedValue(value)}`;
  }
  return `${value.kind} ${formatTypedValue(value)}`;
}

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match
  );
}

export function statusTone(
  status: DeltaStatus
): "muted" | "warning" | "success" | "danger" | "info" {
  if (status === "unchanged") return "muted";
  if (status === "added") return "success";
  if (status === "removed") return "danger";
  if (status === "unknown") return "info";
  return "warning";
}

export function captureTone(
  status: CaptureStatus
): "muted" | "warning" | "success" | "danger" | "info" {
  if (status === "failed") return "danger";
  if (status === "empty") return "muted";
  if (status === "incomplete") return "warning";
  return "success";
}

export function formatSide(value: string | null): string {
  return value === null ? "—" : value || "(empty)";
}
