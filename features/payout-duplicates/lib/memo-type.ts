import type { MemoType } from "@/features/payout-duplicates/types";

const MEMO_ALIASES: Record<string, MemoType> = {
  none: "none",
  memo_none: "none",
  memo_none_: "none",
  text: "text",
  memo_text: "text",
  id: "id",
  memo_id: "id",
  hash: "hash",
  memo_hash: "hash",
  return: "return",
  memo_return: "return"
};

/** Map a pasted memo type onto the canonical set used for identity. */
export function normalizeMemoType(raw: string | null | undefined): MemoType | null {
  if (raw === null || raw === undefined) return "none";
  const value = raw.trim().toLowerCase().replace(/[\s-]+/g, "_");
  if (!value) return "none";
  return MEMO_ALIASES[value] ?? null;
}
