import { afterEach, describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { useDeploymentInventory } from "@/features/deployment-inventory/hooks/useDeploymentInventory";
import { sampleJson, secretSeed } from "@/features/deployment-inventory/fixtures/records.fixture";
import { emptyJson } from "@/features/deployment-inventory/fixtures/records.fixture";
import { invalidContractRow } from "@/features/deployment-inventory/fixtures/boundary.fixture";

afterEach(() => vi.restoreAllMocks());

describe("useDeploymentInventory", () => {
  it("starts idle", () => {
    const { result } = renderHook(() => useDeploymentInventory());
    expect(result.current.state).toEqual({ status: "idle" });
  });

  it("goes idle → loading → success and makes no request", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const { result } = renderHook(() => useDeploymentInventory());
    act(() => result.current.submitText(sampleJson, { kind: "sample" }));
    expect(result.current.state).toEqual({ status: "loading" });
    await waitFor(() => expect(result.current.state.status).toBe("success"));
    expect(result.current.state).toMatchObject({
      status: "success",
      report: { contractCount: 4, evidence: "incomplete" }
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("reports empty input without keeping a previous result", async () => {
    const { result } = renderHook(() => useDeploymentInventory());
    act(() => result.current.submitText(sampleJson));
    await waitFor(() => expect(result.current.state.status).toBe("success"));
    act(() => result.current.submitText(""));
    await waitFor(() => expect(result.current.state).toEqual({ status: "error", code: "empty_input" }));
  });

  it("succeeds with an empty inventory", async () => {
    const { result } = renderHook(() => useDeploymentInventory());
    act(() => result.current.submitText(emptyJson));
    await waitFor(() => expect(result.current.state).toMatchObject({ status: "success", report: { evidence: "empty" } }));
  });

  it("keeps a row reference on invalid records", async () => {
    const { result } = renderHook(() => useDeploymentInventory());
    act(() => result.current.submitText(invalidContractRow));
    await waitFor(() =>
      expect(result.current.state).toMatchObject({
        status: "error",
        code: "invalid_record",
        detail: { index: 1, field: "contractId" }
      })
    );
  });

  it("refuses a secret seed and never keeps it in state", async () => {
    const { result } = renderHook(() => useDeploymentInventory());
    act(() => result.current.submitText(secretSeed));
    await waitFor(() => expect(result.current.state).toEqual({ status: "error", code: "secret_key_rejected" }));
    expect(JSON.stringify(result.current.state)).not.toContain(secretSeed);
  });

  it("reset returns to idle and discards work still in flight", async () => {
    const { result } = renderHook(() => useDeploymentInventory());
    act(() => result.current.submitText(sampleJson));
    act(() => result.current.reset());
    expect(result.current.state).toEqual({ status: "idle" });
    await act(async () => {
      await Promise.resolve();
    });
    expect(result.current.state).toEqual({ status: "idle" });
  });
});
