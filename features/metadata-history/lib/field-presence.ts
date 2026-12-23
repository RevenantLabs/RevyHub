import type { FieldValue } from "@/features/metadata-history/types";

/** Classifies a declared TOML key as missing, empty, or present. */
export function classifyPresence(declared: boolean, raw: string | undefined): FieldValue {
  if (!declared) return { presence: "missing", value: null };
  const value = raw ?? "";
  if (value === "") return { presence: "empty", value: "" };
  return { presence: "present", value };
}

export function presenceOf(fields: Record<string, string | undefined>, key: string): FieldValue {
  return classifyPresence(Object.prototype.hasOwnProperty.call(fields, key), fields[key]);
}

export function isPresent(value: FieldValue): boolean {
  return value.presence === "present";
}

export function sameFieldValue(left: FieldValue, right: FieldValue): boolean {
  return left.presence === right.presence && left.value === right.value;
}
