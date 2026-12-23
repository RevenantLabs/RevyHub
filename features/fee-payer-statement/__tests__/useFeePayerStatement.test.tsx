import { describe, expect, it } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { useFeePayerStatement } from "@/features/fee-payer-statement/hooks/useFeePayerStatement";
import {
  emptyJson,
  invalidHashJson,
  missingFeeJson,
  sampleJson,
  secretSeed
} from "@/features/fee-payer-statement/fixtures/feePayerStatement.fixture";

describe("useFeePayerStatement", () => {
  it("starts idle", () => {
    const { result } = renderHook(() => useFeePayerStatement());
    expect(result.current.state.status).toBe("idle");
  });

  it("builds a statement from the sample", () => {
    const { result } = renderHook(() => useFeePayerStatement());
    act(() => result.current.submitText(sampleJson));
    expect(result.current.state.status).toBe("success");
    if (result.current.state.status !== "success") return;
    expect(result.current.state.report.successfulStroops).toBe("700");
  });

  it("reports an empty result separately from idle", () => {
    const { result } = renderHook(() => useFeePayerStatement());
    act(() => result.current.submitText(emptyJson));
    expect(result.current.state.status).toBe("success");
    if (result.current.state.status !== "success") return;
    expect(result.current.state.report.kind).toBe("empty");
  });

  it("reports incomplete evidence when fee_charged is absent", () => {
    const { result } = renderHook(() => useFeePayerStatement());
    act(() => result.current.submitText(missingFeeJson));
    expect(result.current.state.status).toBe("success");
    if (result.current.state.status !== "success") return;
    expect(result.current.state.report.kind).toBe("incomplete");
  });

  it("replaces a previous result when the next input is invalid", () => {
    const { result } = renderHook(() => useFeePayerStatement());
    act(() => result.current.submitText(sampleJson));
    act(() => result.current.submitText(invalidHashJson));
    expect(result.current.state.status).toBe("error");
  });

  it("does not keep a secret seed in hook state", () => {
    const { result } = renderHook(() => useFeePayerStatement());
    act(() => result.current.submitText(secretSeed));
    expect(result.current.state).toEqual({ status: "error", code: "secret_key" });
    expect(JSON.stringify(result.current.state)).not.toContain(secretSeed);
  });

  it("returns to idle on reset", () => {
    const { result } = renderHook(() => useFeePayerStatement());
    act(() => result.current.submitText(sampleJson));
    act(() => result.current.reset());
    expect(result.current.state.status).toBe("idle");
  });

  it("reads a local file", async () => {
    const { result } = renderHook(() => useFeePayerStatement());
    await act(async () => {
      await result.current.submitFile(new File([sampleJson], "fees.json", { type: "application/json" }));
    });
    await waitFor(() => expect(result.current.state.status).toBe("success"));
  });
});
