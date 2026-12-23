import { afterEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useResponseShapes } from "@/features/response-shapes/hooks/useResponseShapes";
import { annotatedSampleText, identicalBundleText } from "@/features/response-shapes/fixtures/responseShapes.fixture";
import { malformedJson, secretSeed } from "@/features/response-shapes/fixtures/boundary.fixture";

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

afterEach(() => vi.restoreAllMocks());

describe("useResponseShapes", () => {
  it("starts idle", () => {
    const { result } = renderHook(() => useResponseShapes());
    expect(result.current.state).toEqual({ status: "idle" });
  });

  it("goes idle → loading → success and makes no request", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const { result } = renderHook(() => useResponseShapes());

    act(() => void result.current.submit({ bundle: annotatedSampleText }));
    expect(result.current.state).toEqual({ status: "loading" });

    await act(async () => {
      await flush();
    });

    expect(result.current.state.status).toBe("success");
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("reports malformed JSON as an error", async () => {
    const { result } = renderHook(() => useResponseShapes());
    await act(async () => {
      await result.current.submit({ bundle: malformedJson });
    });
    expect(result.current.state.status).toBe("error");
    if (result.current.state.status !== "error") return;
    expect(result.current.state.code).toBe("malformed_json");
  });

  it("refuses a secret seed and never keeps it in state", async () => {
    const { result } = renderHook(() => useResponseShapes());
    await act(async () => {
      await result.current.submit({ bundle: secretSeed });
    });
    expect(result.current.state).toEqual({ status: "error", code: "secret_key" });
    expect(JSON.stringify(result.current.state)).not.toContain(secretSeed);
  });

  it("distinguishes an empty result from incomplete evidence", async () => {
    const { result } = renderHook(() => useResponseShapes());
    await act(async () => {
      await result.current.submit({ bundle: identicalBundleText });
    });
    expect(result.current.state).toMatchObject({
      status: "success",
      report: { emptyResult: true, evidenceComplete: true }
    });
  });

  it("never lets an obsolete comparison overwrite a newer result", async () => {
    const { result } = renderHook(() => useResponseShapes());

    act(() => void result.current.submit({ bundle: malformedJson }));
    await act(async () => {
      await result.current.submit({ bundle: identicalBundleText });
    });
    expect(result.current.state).toMatchObject({ status: "success", report: { emptyResult: true } });

    await act(async () => {
      await flush();
    });
    expect(result.current.state).toMatchObject({ status: "success", report: { emptyResult: true } });
  });

  it("reset returns to idle and drops a result still in flight", async () => {
    const { result } = renderHook(() => useResponseShapes());

    act(() => void result.current.submit({ bundle: annotatedSampleText }));
    act(() => result.current.reset());
    expect(result.current.state).toEqual({ status: "idle" });

    await act(async () => {
      await flush();
    });
    expect(result.current.state).toEqual({ status: "idle" });
  });
});
