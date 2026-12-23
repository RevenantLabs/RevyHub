import { describe, expect, it } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { useSettlementDelay } from "@/features/settlement-delay/hooks/useSettlementDelay";
import { annotatedSampleJson } from "@/features/settlement-delay/fixtures/annotated-sample.fixture";
import {
  emptyJson,
  invalidHashJson,
  secretSeed,
  singleJson
} from "@/features/settlement-delay/fixtures/settlementDelay.fixture";

function jsonFile(contents: string, name = "records.json") {
  return new File([contents], name, { type: "application/json" });
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("useSettlementDelay", () => {
  it("starts idle", () => {
    const { result } = renderHook(() => useSettlementDelay());
    expect(result.current.state).toEqual({ status: "idle" });
  });

  it("reports a successful run against pasted text", () => {
    const { result } = renderHook(() => useSettlementDelay());

    act(() => result.current.submitText(singleJson));

    expect(result.current.state.status).toBe("success");
    expect(result.current.state).toMatchObject({
      source: { kind: "text" },
      report: { outcome: "complete" }
    });
  });

  it("reports empty input as an error", () => {
    const { result } = renderHook(() => useSettlementDelay());

    act(() => result.current.submitText(""));

    expect(result.current.state).toEqual({ status: "error", code: "empty_input" });
  });

  it("carries row references for invalid records", () => {
    const { result } = renderHook(() => useSettlementDelay());

    act(() => result.current.submitText(invalidHashJson));

    expect(result.current.state.status).toBe("error");
    expect(result.current.state).toMatchObject({ code: "invalid_records" });
  });

  it("classifies an empty document as a successful empty result", () => {
    const { result } = renderHook(() => useSettlementDelay());

    act(() => result.current.submitText(emptyJson));

    expect(result.current.state).toMatchObject({
      status: "success",
      report: { outcome: "empty" }
    });
  });

  it("never carries a secret key into state", () => {
    const { result } = renderHook(() => useSettlementDelay());

    act(() => result.current.submitText(secretSeed));

    expect(result.current.state).toEqual({ status: "error", code: "secret_key_rejected" });
    expect(JSON.stringify(result.current.state)).not.toContain(secretSeed);
  });

  it("shows a loading state while a file is being read", async () => {
    const { result } = renderHook(() => useSettlementDelay());

    let release: (() => void) | undefined;
    const file = jsonFile(singleJson);
    Object.defineProperty(file, "text", {
      value: () =>
        new Promise<string>((resolve) => {
          release = () => resolve(singleJson);
        })
    });

    act(() => void result.current.submitFile(file));
    expect(result.current.state).toEqual({ status: "loading" });

    act(() => release?.());
    await waitFor(() => expect(result.current.state.status).toBe("success"));
  });

  it("never lets a slow earlier read overwrite a newer result", async () => {
    const { result } = renderHook(() => useSettlementDelay());

    let releaseSlow: (() => void) | undefined;
    const slow = jsonFile(annotatedSampleJson, "slow.json");
    Object.defineProperty(slow, "text", {
      value: () =>
        new Promise<string>((resolve) => {
          releaseSlow = () => resolve(annotatedSampleJson);
        })
    });

    act(() => void result.current.submitFile(slow));
    act(() => result.current.submitText(singleJson));

    expect(result.current.state).toMatchObject({ source: { kind: "text" } });

    await act(async () => {
      releaseSlow?.();
      await flush();
    });

    expect(result.current.state).toMatchObject({
      status: "success",
      source: { kind: "text" },
      report: { outcome: "complete" }
    });
  });

  it("returns to idle on reset and does not keep the previous report", () => {
    const { result } = renderHook(() => useSettlementDelay());

    act(() => result.current.submitText(singleJson));
    act(() => result.current.reset());

    expect(result.current.state).toEqual({ status: "idle" });
  });
});
