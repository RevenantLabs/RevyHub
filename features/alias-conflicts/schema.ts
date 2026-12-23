import { err, ok, type Result } from "@/core/result/result";
import { containsSecretSeed, MAX_EXPORT_CHARS, parseContactExport } from "@/features/alias-conflicts/lib/contact-identity";
import type { AliasErrorCode, AliasErrorDetail, AliasInput } from "@/features/alias-conflicts/types";

export interface RawAliasInput { first: string; second: string }
export function parseAliasInput(raw: RawAliasInput): Result<AliasInput, AliasErrorCode, AliasErrorDetail> {
  for (const source of [1, 2] as const) {
    const value = source === 1 ? raw.first : raw.second;
    if (value.length > MAX_EXPORT_CHARS) return err("too_large", { source, field: `export ${source}` });
  }
  for (const source of [1, 2] as const) {
    const value = source === 1 ? raw.first : raw.second;
    if (containsSecretSeed(value)) return err("secret_key", { source, field: `export ${source}` });
  }
  const first = parseContactExport(raw.first, 1);
  if (!first.ok) return err(first.code, first.detail);
  const second = parseContactExport(raw.second, 2);
  if (!second.ok) return err(second.code, second.detail);
  return ok({ first: first.value, second: second.value });
}
