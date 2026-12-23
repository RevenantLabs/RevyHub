import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useLedgerContinuity } from "@/features/ledger-continuity/hooks/useLedgerContinuity";
import { sampleText } from "@/features/ledger-continuity/fixtures/ledgerContinuity.fixture";
describe("useLedgerContinuity", () => {
  it("clears results on invalid input and reset", async () => {
    const { result } = renderHook(useLedgerContinuity);
    await act(async () => { await result.current.submit(sampleText); });
    expect(result.current.state.status).toBe("success");
    await act(async () => { await result.current.submit("{"); });
    expect(result.current.state).toMatchObject({ status: "error", code: "invalid_json" });
    act(() => result.current.reset());
    expect(result.current.state.status).toBe("idle");
  });
});
