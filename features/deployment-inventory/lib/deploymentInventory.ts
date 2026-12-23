import { ok, type Result } from "@/core/result/result";
import { joinCodeReuse, countFindings } from "@/features/deployment-inventory/lib/code-reuse";
import { indexInventory } from "@/features/deployment-inventory/lib/deployment-records";
import type {
  InventoryErrorCode,
  InventoryErrorDetail,
  InventoryReport
} from "@/features/deployment-inventory/types";

/**
 * Builds the inventory from already-bounded text.
 *
 * Invalid input is a Result error. A well-formed document with no rows is a
 * successful empty result. Missing installations or unknown current code keep
 * the report and mark evidence incomplete.
 */
export function buildInventory(
  text: string
): Result<InventoryReport, InventoryErrorCode, InventoryErrorDetail> {
  const indexed = indexInventory(text);
  if (!indexed.ok) return indexed;

  const { deployments, installations } = indexed.value;
  const findings = joinCodeReuse(indexed.value);
  const wasmContractCount = deployments.filter((row) => row.executable.variant === "wasm").length;
  const nativeAssetCount = deployments.filter(
    (row) => row.executable.variant === "stellar_asset" && row.executable.asset.kind === "native"
  ).length;

  const missingLinkCount = countFindings(findings, "missing_installation");
  const conflictCount = countFindings(findings, "conflict");
  const unknownCurrent = countFindings(findings, "current_code_unknown");
  const empty = deployments.length === 0 && installations.length === 0;
  const incomplete = !empty && (missingLinkCount > 0 || conflictCount > 0 || unknownCurrent > 0);

  return ok({
    network: indexed.value.network,
    deployments,
    installations,
    collapsedDeployments: indexed.value.collapsedDeployments,
    collapsedInstallations: indexed.value.collapsedInstallations,
    findings,
    contractCount: new Set(deployments.map((row) => row.contractId)).size,
    wasmContractCount,
    nativeAssetCount,
    reuseCount: countFindings(findings, "reuse"),
    missingLinkCount,
    conflictCount,
    codeChangedCount: countFindings(findings, "code_changed"),
    evidence: empty ? "empty" : incomplete ? "incomplete" : "complete"
  });
}
