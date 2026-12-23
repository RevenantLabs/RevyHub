import { describe, expect, it } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { useTransactionDependencies } from "@/features/transaction-dependencies/hooks/useTransactionDependencies";
import {
  expectedSampleOrder,
  sampleJson,
  secretDocumentJson,
  secretSeed
} from "@/features/transaction-dependencies/fixtures/transactionDependencies.fixture";

describe("useTransactionDependencies", () => {
  it("starts idle", () => {
    const { result } = renderHook(() => useTransactionDependencies());
    expect(result.current.state).toEqual({ status: "idle" });
  });

  it("maps the sample and records the source", () => {
    const { result } = renderHook(() => useTransactionDependencies());
    act(() => result.current.submitText(sampleJson, { kind: "sample" }));
    expect(result.current.state.status).toBe("success");
    if (result.current.state.status === "success") {
      expect(result.current.state.result.order.ordered).toEqual([...expectedSampleOrder]);
      expect(result.current.state.source).toEqual({ kind: "sample" });
    }
  });

  it("reports empty input as an error", () => {
    const { result } = renderHook(() => useTransactionDependencies());
    act(() => result.current.submitText(""));
    expect(result.current.state).toEqual({ status: "error", code: "empty_input" });
  });

  it("never carries a secret key into state", () => {
    const { result } = renderHook(() => useTransactionDependencies());
    act(() => result.current.submitText(secretDocumentJson));
    expect(result.current.state).toEqual({ status: "error", code: "secret_key" });
    expect(JSON.stringify(result.current.state)).not.toContain(secretSeed);
  });

  it("returns to idle on reset and drops the previous result", () => {
    const { result } = renderHook(() => useTransactionDependencies());
    act(() => result.current.submitText(sampleJson));
    act(() => result.current.reset());
    expect(result.current.state).toEqual({ status: "idle" });
  });

  it("shows loading while a file is read", async () => {
    const { result } = renderHook(() => useTransactionDependencies());
    let release: (() => void) | undefined;
    const file = new File([sampleJson], "drafts.json", { type: "application/json" });
    Object.defineProperty(file, "text", {
      value: () =>
        new Promise<string>((resolve) => {
          release = () => resolve(sampleJson);
        })
    });

    act(() => void result.current.submitFile(file));
    expect(result.current.state).toEqual({ status: "loading" });

    act(() => release?.());
    await waitFor(() => expect(result.current.state.status).toBe("success"));
  });
});
