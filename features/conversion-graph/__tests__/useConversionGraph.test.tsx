import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { withMswHandlers } from "@/core/testing/msw";
import { useConversionGraph } from "@/features/conversion-graph/hooks/useConversionGraph";
import { handlers } from "@/features/conversion-graph/msw/handlers";
import {
  sampleForm,
  secretSeed
} from "@/features/conversion-graph/fixtures/conversionGraph.fixture";

withMswHandlers(...handlers);

describe("useConversionGraph", () => {
  it("starts idle", () => {
    const { result } = renderHook(() => useConversionGraph());
    expect(result.current.state.status).toBe("idle");
  });

  it("builds the sample and resets without retaining results", async () => {
    const { result } = renderHook(() => useConversionGraph());
    await act(async () => {
      await result.current.submit(sampleForm);
    });
    expect(result.current.state.status).toBe("success");
    act(() => result.current.reset());
    expect(result.current.state).toEqual({ status: "idle" });
  });

  it("reports a validation error for empty input", async () => {
    const { result } = renderHook(() => useConversionGraph());
    await act(async () => {
      await result.current.submit({ snapshot: "", hopLimit: "3", source: "", destination: "" });
    });
    expect(result.current.state.status).toBe("error");
  });

  it("does not keep a secret seed in hook state", async () => {
    const { result } = renderHook(() => useConversionGraph());
    await act(async () => {
      await result.current.submit({ ...sampleForm, snapshot: secretSeed });
    });
    expect(result.current.state.status).toBe("error");
    expect(JSON.stringify(result.current.state)).not.toContain(secretSeed);
  });

  it("lets a later valid submit replace an earlier error", async () => {
    const { result } = renderHook(() => useConversionGraph());
    await act(async () => {
      await result.current.submit({ ...sampleForm, snapshot: "{bad" });
    });
    expect(result.current.state.status).toBe("error");
    await act(async () => {
      await result.current.submit(sampleForm);
    });
    expect(result.current.state.status).toBe("success");
  });
});
