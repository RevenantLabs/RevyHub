import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { usePoolPriceBounds } from "@/features/pool-price-bounds/hooks/usePoolPriceBounds";
import {
  annotatedSampleJson,
  emptyPoolJson,
  emptyReservesJson,
  reversedBoundsJson,
  secretDocumentJson
} from "@/features/pool-price-bounds/fixtures/poolPriceBounds.fixture";

describe("usePoolPriceBounds", () => {
  it("starts idle and reviews the annotated sample", async () => {
    const { result } = renderHook(() => usePoolPriceBounds());
    expect(result.current.state.status).toBe("idle");
    await act(async () => {
      await result.current.submit(annotatedSampleJson);
    });
    expect(result.current.state.status).toBe("success");
  });

  it("distinguishes invalid input, empty results and incomplete evidence", async () => {
    const { result } = renderHook(() => usePoolPriceBounds());
    await act(async () => {
      await result.current.submit(reversedBoundsJson);
    });
    expect(result.current.state.status).toBe("error");

    await act(async () => {
      await result.current.submit(emptyReservesJson);
    });
    expect(result.current.state.status).toBe("empty");

    await act(async () => {
      await result.current.submit(emptyPoolJson);
    });
    expect(result.current.state.status).toBe("incomplete");
  });

  it("redacts secret input and drops stale results after reset", async () => {
    const { result } = renderHook(() => usePoolPriceBounds());
    await act(async () => {
      await result.current.submit(secretDocumentJson);
    });
    expect(result.current.state.status).toBe("error");
    if (result.current.state.status === "error") {
      expect(result.current.state.failure.code).toBe("secret_key_rejected");
    }
    expect(result.current.redactions).toBe(1);

    let pending: Promise<void>;
    act(() => {
      pending = result.current.submit(annotatedSampleJson);
      result.current.reset();
    });
    await act(async () => {
      await pending!;
    });
    expect(result.current.state.status).toBe("idle");
  });
});
