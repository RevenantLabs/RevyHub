import { describe, expect, it } from "vitest";
import { buildInventory } from "@/features/deployment-inventory/lib/deploymentInventory";
import {
  missingContract,
  missingHash,
  nativeContract,
  sampleExpected,
  sampleJson,
  sharedA,
  sharedB,
  sharedHash,
  upgradedHash
} from "@/features/deployment-inventory/fixtures/records.fixture";
import {
  conflictingDeployments,
  conflictingInstallations,
  unknownCurrentJson
} from "@/features/deployment-inventory/fixtures/boundary.fixture";
import { emptyJson } from "@/features/deployment-inventory/fixtures/records.fixture";

describe("buildInventory sample", () => {
  it("matches the annotated sample: shared code, native asset, missing installation, distinct current hash", () => {
    const result = buildInventory(sampleJson);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const report = result.value;
    expect(report.contractCount).toBe(sampleExpected.contractCount);
    expect(report.wasmContractCount).toBe(sampleExpected.wasmContractCount);
    expect(report.nativeAssetCount).toBe(sampleExpected.nativeAssetCount);
    expect(report.reuseCount).toBe(sampleExpected.reuseCount);
    expect(report.missingLinkCount).toBe(sampleExpected.missingLinkCount);
    expect(report.codeChangedCount).toBe(sampleExpected.codeChangedCount);
    expect(report.evidence).toBe(sampleExpected.evidence);

    const reuse = report.findings.find((finding) => finding.kind === "reuse");
    expect(reuse).toMatchObject({
      kind: "reuse",
      wasmHash: sharedHash,
      phase: "deployment",
      contractIds: [sharedA, sharedB]
    });

    const changed = report.findings.find((finding) => finding.kind === "code_changed");
    expect(changed).toMatchObject({
      kind: "code_changed",
      contractId: sharedB,
      deploymentHash: sharedHash,
      currentHash: upgradedHash
    });

    const missing = report.findings.find((finding) => finding.kind === "missing_installation");
    expect(missing).toMatchObject({
      kind: "missing_installation",
      contractId: missingContract,
      wasmHash: missingHash,
      phase: "deployment"
    });

    const native = report.deployments.find((row) => row.contractId === nativeContract);
    expect(native?.executable.variant).toBe("stellar_asset");
    expect(native?.currentWasmHash).toBeNull();
  });
});

describe("join outcomes", () => {
  it("treats a valid document with no rows as an empty result", () => {
    const result = buildInventory(emptyJson);
    expect(result.ok && result.value.evidence).toBe("empty");
  });

  it("reports conflicting deployment rows for one contract ID", () => {
    const result = buildInventory(conflictingDeployments);
    expect(result.ok && result.value.conflictCount).toBe(1);
    expect(result.ok && result.value.findings.some((finding) => finding.kind === "conflict")).toBe(true);
    expect(result.ok && result.value.evidence).toBe("incomplete");
  });

  it("reports conflicting installation ledgers for one hash", () => {
    const result = buildInventory(conflictingInstallations);
    expect(result.ok && result.value.findings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ kind: "conflict", conflict: "installation_ledger", wasmHash: sharedHash })
      ])
    );
  });

  it("marks unknown current code as incomplete evidence", () => {
    const result = buildInventory(unknownCurrentJson);
    expect(result.ok && result.value.evidence).toBe("incomplete");
    expect(result.ok && result.value.findings.some((finding) => finding.kind === "current_code_unknown")).toBe(true);
  });
});
