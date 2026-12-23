import { afterEach, describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { useReturnValueDiff } from "@/features/return-value-diff/hooks/useReturnValueDiff";
import {
  i32Capture,
  sampleAfter,
  sampleBefore,
  secretSeed,
  u32Capture
} from "@/features/return-value-diff/fixtures/returnValueDiff.fixture";

afterEach(() => vi.restoreAllMocks());

describe("useReturnValueDiff", () => {
  it("starts idle", () => {
    const { result } = renderHook(() => useReturnValueDiff());
    expect(result.current.state).toEqual({ status: "idle" });
  });

  it("goes idle to loading to success and makes no request", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const { result } = renderHook(() => useReturnValueDiff());

    act(() => {
      void result.current.submit({ before: sampleBefore, after: sampleAfter });
    });
    expect(result.current.state.status).toBe("loading");

    await waitFor(() => expect(result.current.state.status).toBe("success"));
    expect(result.current.state).toMatchObject({
      report: { root: { status: "type_changed" } }
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("reports empty input without keeping a previous result", async () => {
    const { result } = renderHook(() => useReturnValueDiff());
    await act(async () => {
      await result.current.submit({ before: i32Capture, after: u32Capture });
    });
    expect(result.current.state.status).toBe("success");

    await act(async () => {
      await result.current.submit({ before: "", after: u32Capture });
    });
    expect(result.current.state).toMatchObject({
      status: "error",
      code: "empty_input",
      detail: { field: "before" }
    });
  });

  it("refuses a secret seed and never keeps it in state", async () => {
    const { result } = renderHook(() => useReturnValueDiff());
    await act(async () => {
      await result.current.submit({ before: secretSeed, after: u32Capture });
    });
    expect(result.current.state).toMatchObject({ status: "error", code: "secret_key" });
    expect(JSON.stringify(result.current.state)).not.toContain(secretSeed);
    expect(result.current.redactions).toBe(1);
  });

  it("reset returns to idle", async () => {
    const { result } = renderHook(() => useReturnValueDiff());
    await act(async () => {
      await result.current.submit({ before: i32Capture, after: u32Capture });
    });
    act(() => result.current.reset());
    expect(result.current.state).toEqual({ status: "idle" });
  });
});
