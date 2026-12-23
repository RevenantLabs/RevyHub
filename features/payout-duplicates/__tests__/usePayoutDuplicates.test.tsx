import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { usePayoutDuplicates } from "@/features/payout-duplicates/hooks/usePayoutDuplicates";
import {
  annotatedSampleJson,
  emptyBatchesJson,
  incompleteNextJson,
  reversedAmountJson,
  secretDocumentJson
} from "@/features/payout-duplicates/fixtures/payoutDuplicates.fixture";

describe("usePayoutDuplicates", () => {
  it("starts idle and reviews the annotated sample", async () => {
    const { result } = renderHook(() => usePayoutDuplicates());
    expect(result.current.state.status).toBe("idle");
    await act(async () => {
      await result.current.submit(annotatedSampleJson);
    });
    expect(result.current.state.status).toBe("success");
  });

  it("distinguishes invalid input, empty results and incomplete evidence", async () => {
    const { result } = renderHook(() => usePayoutDuplicates());
    await act(async () => {
      await result.current.submit(reversedAmountJson);
    });
    expect(result.current.state.status).toBe("error");

    await act(async () => {
      await result.current.submit(emptyBatchesJson);
    });
    expect(result.current.state.status).toBe("empty");

    await act(async () => {
      await result.current.submit(incompleteNextJson);
    });
    expect(result.current.state.status).toBe("incomplete");
  });

  it("redacts secret input and drops stale results after reset", async () => {
    const { result } = renderHook(() => usePayoutDuplicates());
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
