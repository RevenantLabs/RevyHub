import { Networks } from "@stellar/stellar-sdk";
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useTtlExtensionCostComparator } from "@/features/ttl-extension-cost-comparator/hooks/useTtlExtensionCostComparator";
import {
  boundaryBaselineBundle,
  boundaryCandidateFailedBundle,
  syntheticSecretSeed,
} from "@/features/ttl-extension-cost-comparator/fixtures/boundary.fixture";

describe("useTtlExtensionCostComparator", () => {
  it("compares runs, filters added footprint keys, resets, and redacts secret seeds", () => {
    const { result } = renderHook(() => useTtlExtensionCostComparator());
    expect(result.current.state.status).toBe("idle");

    act(() => {
      result.current.submit({
        baselineBundle: boundaryBaselineBundle,
        candidateBundle: boundaryCandidateFailedBundle,
        networkPassphrase: Networks.TESTNET,
      });
    });

    expect(result.current.state.status).toBe("success");
    expect(result.current.visibleFootprintItems).toHaveLength(2);

    act(() => {
      result.current.setFilter("added");
    });
    expect(result.current.visibleFootprintItems).toHaveLength(1);
    expect(result.current.visibleFootprintItems[0]?.status).toBe("added");

    act(() => {
      result.current.reset();
    });
    expect(result.current.state.status).toBe("idle");

    act(() => {
      result.current.submit({
        baselineBundle: syntheticSecretSeed,
        candidateBundle: boundaryCandidateFailedBundle,
        networkPassphrase: Networks.TESTNET,
      });
    });
    expect(result.current.redactions).toBe(1);
    expect(JSON.stringify(result.current.state)).not.toContain(syntheticSecretSeed);
  });
});
