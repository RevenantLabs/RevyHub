import type { FindingKind, JsonType, ResponseShapesErrorDetail } from "@/features/response-shapes/types";

/** Presentation-only helpers. Keep formatting out of components and logic. */

/** Fills `{name}` placeholders in a copy string. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match
  );
}

export function formatTypes(types: JsonType[]): string {
  return types.length ? types.join(" | ") : "—";
}

export function formatPresence(count: number, total: number): string {
  return `${count}/${total}`;
}

export function formatSampleList(ids: string[]): string {
  return ids.length ? ids.join(", ") : "—";
}

/**
 * Renders a JSON number token exactly.
 *
 * Integer tokens are normalised through `BigInt` so a ledger sequence is
 * never shown as a rounded IEEE-754 value.
 */
export function formatExactNumber(raw: string): string {
  if (/^-?\d+$/.test(raw)) return BigInt(raw).toString();
  return raw;
}

export function formatErrorReference(detail: ResponseShapesErrorDetail | undefined): string {
  if (!detail) return "";
  const parts: string[] = [];
  if (detail.side) parts.push(detail.side);
  if (detail.row) parts.push(`row ${detail.row}`);
  if (detail.field) parts.push(detail.field);
  return parts.join(" · ");
}

const KIND_TONES: Record<FindingKind, "info" | "warning" | "danger" | "muted"> = {
  newly_observed: "info",
  absent: "warning",
  nullable: "muted",
  type_changing: "danger"
};

export function findingTone(kind: FindingKind) {
  return KIND_TONES[kind];
}

/** Short fingerprint of a pasted bundle, used only to drop stale results. */
export function inputFingerprint(value: string): string {
  return `${value.length}:${value.slice(0, 24)}:${value.slice(-24)}`;
}
