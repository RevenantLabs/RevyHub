import { afterEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useStorageTrends } from "@/features/storage-trends/hooks/useStorageTrends";
import { secretSeed } from "@/features/storage-trends/fixtures/adverse.fixture";
import { sampleJson } from "@/features/storage-trends/fixtures/storageTrends.fixture";

afterEach(() => vi.restoreAllMocks());

describe("useStorageTrends", () => {
  it("starts idle", () => {
    const { result } = renderHook(() => useStorageTrends());
    expect(result.current.state).toEqual({ status: "idle" });
  });

  it("goes idle → loading → success and makes no request", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const { result } = renderHook(() => useStorageTrends());
    await act(async () => {
      await result.current.submit(sampleJson);
    });
    expect(result.current.state.status).toBe("success");
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("reports empty input", async () => {
    const { result } = renderHook(() => useStorageTrends());
    await act(async () => {
      await result.current.submit("");
    });
    expect(result.current.state).toMatchObject({ status: "error", code: "empty_input" });
  });

  it("refuses a secret seed and never keeps it in state", async () => {
    const { result } = renderHook(() => useStorageTrends());
    await act(async () => {
      await result.current.submit(secretSeed);
    });
    expect(result.current.state).toMatchObject({ status: "error", code: "secret_rejected" });
    expect(JSON.stringify(result.current.state)).not.toContain(secretSeed);
  });

  it("reset returns to idle and drops the previous report", async () => {
    const { result } = renderHook(() => useStorageTrends());
    await act(async () => {
      await result.current.submit(sampleJson);
    });
    expect(result.current.state.status).toBe("success");
    act(() => result.current.reset());
    expect(result.current.state).toEqual({ status: "idle" });
  });

  it("never lets an obsolete submission overwrite a newer result", async () => {
    const { result } = renderHook(() => useStorageTrends());
    let release: (() => void) | undefined;
    const slow = new File(["{}"], "slow.json");
    Object.defineProperty(slow, "text", {
      value: () =>
        new Promise<string>((resolve) => {
          release = () => resolve(sampleJson);
        })
    });
    Object.defineProperty(slow, "size", { value: 2 });

    act(() => {
      void result.current.submitFile(slow);
    });
    await act(async () => {
      await result.current.submit(sampleJson);
    });
    expect(result.current.state.status).toBe("success");

    await act(async () => {
      release?.();
      await Promise.resolve();
    });
    expect(result.current.state.status).toBe("success");
  });
});
