import { StrKey } from "@stellar/stellar-sdk";
import { err, ok, type Result } from "@/core/result/result";
import { buildCurrencySnapshots } from "@/features/metadata-history/lib/currency-snapshots";
import { buildFieldRevisions } from "@/features/metadata-history/lib/field-revisions";
import { classifyResultKind, collectIncompleteReasons } from "@/features/metadata-history/lib/outcome";
import { parseCurrencyToml } from "@/features/metadata-history/lib/toml-currency-parser";
import { issue } from "@/features/metadata-history/lib/validation-refs";
import type {
  MetadataHistoryErrorCode,
  MetadataHistoryErrorDetail,
  MetadataHistoryInput,
  MetadataHistoryResult
} from "@/features/metadata-history/types";

/** Core offline analysis. Never throws for expected failures. */
export function runMetadataHistory(
  input: MetadataHistoryInput
): Result<MetadataHistoryResult, MetadataHistoryErrorCode, MetadataHistoryErrorDetail> {
  if (!StrKey.isValidEd25519PublicKey(input.issuer)) {
    return err("invalid_issuer", {
      issues: [issue("invalid_issuer", "issuer", { field: "issuer" })]
    });
  }

  const parsedExports = [];

  for (let index = 0; index < input.exports.length; index += 1) {
    const entry = input.exports[index];
    const snapshotId = entry.exportedAt;
    const parsed = parseCurrencyToml(entry.toml, snapshotId, `exports[${index}].toml`);
    if (!parsed.ok) return parsed;
    parsedExports.push({
      id: snapshotId,
      exportedAt: entry.exportedAt,
      declarations: parsed.value.declarations
    });
  }

  const snapshots = buildCurrencySnapshots(parsedExports, input.code, input.issuer);
  const revisions = buildFieldRevisions(snapshots);
  const incompleteReasons = collectIncompleteReasons(snapshots);
  const kind = classifyResultKind(snapshots, revisions, incompleteReasons);

  return ok({
    kind,
    code: input.code,
    issuer: input.issuer,
    annotation: input.annotation ?? null,
    expectedOutput: input.expectedOutput ?? null,
    snapshots,
    revisions,
    incompleteReasons
  });
}
