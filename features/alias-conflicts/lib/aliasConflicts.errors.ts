import type { AliasErrorCode, AliasErrorDetail } from "@/features/alias-conflicts/types";
import { copy, errorCopy } from "@/features/alias-conflicts/copy";

export function formatAliasError(code: AliasErrorCode, detail?: AliasErrorDetail) {
  return `${detail?.field ?? copy.inputReference}: ${errorCopy[code].description}`;
}
