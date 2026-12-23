import { describe, expect, it } from "vitest";
import { buildInventory } from "@/features/deployment-inventory/lib/deploymentInventory";
import { completeJson, emptyJson, sampleJson } from "@/features/deployment-inventory/fixtures/records.fixture";
import { creditAssetJson, orphanInstallationJson } from "@/features/deployment-inventory/fixtures/boundary.fixture";

describe("buildInventory", () => {
  it("returns a complete report when every hash is installed", () => {
    const result = buildInventory(completeJson);
    expect(result.ok && result.value.evidence).toBe("complete");
    expect(result.ok && result.value.network.id).toBe("public");
  });

  it("distinguishes empty, incomplete and invalid outcomes", () => {
    expect(buildInventory(emptyJson)).toMatchObject({ ok: true, value: { evidence: "empty" } });
    expect(buildInventory(sampleJson)).toMatchObject({ ok: true, value: { evidence: "incomplete" } });
    expect(buildInventory("{")).toMatchObject({ ok: false, code: "invalid_json" });
  });

  it("indexes a credit-asset executable and an unreferenced installation", () => {
    const credit = buildInventory(creditAssetJson);
    expect(credit.ok && credit.value.deployments[0]?.executable).toMatchObject({
      variant: "stellar_asset",
      asset: { kind: "credit", code: "USDC" }
    });
    const orphan = buildInventory(orphanInstallationJson);
    expect(orphan.ok && orphan.value.findings.some((finding) => finding.kind === "orphan_installation")).toBe(true);
  });
});
