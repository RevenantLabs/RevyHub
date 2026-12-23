import { describe, expect, it } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { NetworkProvider } from "@/core/network/NetworkProvider";
import { useMetadataHistory } from "@/features/metadata-history/hooks/useMetadataHistory";
import { annotatedSampleJson, secretSeed } from "@/features/metadata-history/fixtures/metadataHistory.fixture";

function wrapper({ children }: { children: React.ReactNode }) {
  return <NetworkProvider initialNetwork="testnet">{children}</NetworkProvider>;
}

describe("useMetadataHistory", () => {
  it("starts idle", () => {
    const { result } = renderHook(() => useMetadataHistory(), { wrapper });
    expect(result.current.state.status).toBe("idle");
  });

  it("reports an error for empty input", () => {
    const { result } = renderHook(() => useMetadataHistory(), { wrapper });
    act(() => {
      result.current.submit("");
    });
    expect(result.current.state.status).toBe("error");
  });

  it("loads the annotated sample", () => {
    const { result } = renderHook(() => useMetadataHistory(), { wrapper });
    act(() => {
      result.current.submit(annotatedSampleJson);
    });
    expect(result.current.state.status).toBe("success");
  });

  it("resets without retaining the previous result", () => {
    const { result } = renderHook(() => useMetadataHistory(), { wrapper });
    act(() => {
      result.current.submit(annotatedSampleJson);
    });
    act(() => {
      result.current.reset();
    });
    expect(result.current.state).toEqual({ status: "idle" });
  });

  it("does not keep a secret seed in hook state", () => {
    const { result } = renderHook(() => useMetadataHistory(), { wrapper });
    act(() => {
      result.current.submit(secretSeed);
    });
    expect(result.current.state.status).toBe("error");
    expect(JSON.stringify(result.current.state)).not.toContain(secretSeed);
  });
});
