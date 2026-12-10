import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useSponsorshipTransferImpactAuditor } from "@/features/sponsorship-transfer-impact-auditor/hooks/useSponsorshipTransferImpactAuditor";
import { syntheticSecretSeed } from "@/features/sponsorship-transfer-impact-auditor/fixtures/boundary.fixture";
import {
  NORMAL_BASE_RESERVE_XLM,
  normalAfterSnapshot,
  normalBeforeSnapshot,
} from "@/features/sponsorship-transfer-impact-auditor/fixtures/normal.fixture";

describe("useSponsorshipTransferImpactAuditor", () => {
  it("transitions idle -> success, filters changes, and resets cleanly", () => {
    const { result } = renderHook(() => useSponsorshipTransferImpactAuditor());
    expect(result.current.state.status).toBe("idle");

    act(() => {
      result.current.submit({
        beforeSnapshot: normalBeforeSnapshot,
        afterSnapshot: normalAfterSnapshot,
        baseReserveXlm: NORMAL_BASE_RESERVE_XLM,
      });
    });

    expect(result.current.state.status).toBe("success");
    expect(result.current.visibleChanges).toHaveLength(2);

    act(() => {
      result.current.setFilter("created");
    });
    expect(result.current.visibleChanges).toHaveLength(1);
    expect(result.current.visibleChanges[0]?.changeKind).toBe("created");

    act(() => {
      result.current.reset();
    });
    expect(result.current.state.status).toBe("idle");
  });

  it("increments redactions and enters error state without storing a pasted secret seed", () => {
    const { result } = renderHook(() => useSponsorshipTransferImpactAuditor());

    act(() => {
      result.current.submit({
        beforeSnapshot: syntheticSecretSeed,
        afterSnapshot: normalAfterSnapshot,
        baseReserveXlm: "0.5",
      });
    });

    expect(result.current.state).toEqual({ status: "error", code: "invalid_input" });
    expect(result.current.redactions).toBe(1);
    expect(JSON.stringify(result.current.state)).not.toContain(syntheticSecretSeed);
  });
});
