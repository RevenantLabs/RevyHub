import { ok, type Result } from "@/core/result/result";
import { parseExportDocument } from "@/features/storage-trends/lib/document-parse";
import { measureSnapshots } from "@/features/storage-trends/lib/entry-sizes";
import { rankGrowth } from "@/features/storage-trends/lib/growth-ranking";
import { parseStorageTrendsInput } from "@/features/storage-trends/schema";
import type {
  StorageTrendsErrorCode,
  StorageTrendsErrorDetail,
  StorageTrendsInput,
  StorageTrendsReport
} from "@/features/storage-trends/types";

export type AnalyzeResult = Result<StorageTrendsReport, StorageTrendsErrorCode, StorageTrendsErrorDetail>;

/**
 * Analyses ordered encoded-ledger exports entirely offline.
 *
 * Invalid documents fail with a path. A well-formed export with no contract
 * storage is a successful empty result. Missing pages produce a successful
 * report whose absences are labelled incomplete evidence.
 */
export function analyzeStorageTrends(input: StorageTrendsInput): AnalyzeResult {
  const bounded = parseStorageTrendsInput(input.text);
  if (!bounded.ok) return bounded;

  const document = parseExportDocument(bounded.value.text);
  if (!document.ok) return document;

  const measured = measureSnapshots(document.value);
  if (!measured.ok) return measured;

  const ranked = rankGrowth(measured.value.snapshots);
  const entryCount = measured.value.snapshots.reduce((sum, snapshot) => sum + snapshot.entryCount, 0);

  return ok({
    networkPassphrase: document.value.networkPassphrase,
    contractId: document.value.contractId,
    rent: document.value.rent,
    snapshots: measured.value.snapshots,
    totals: ranked.totals,
    findings: ranked.findings,
    contributors: ranked.contributors,
    exclusions: measured.value.exclusions,
    evidenceComplete: ranked.evidenceComplete,
    emptyResult: entryCount === 0
  });
}

export async function runStorageTrends(
  input: StorageTrendsInput
): Promise<AnalyzeResult> {
  return analyzeStorageTrends(input);
}
