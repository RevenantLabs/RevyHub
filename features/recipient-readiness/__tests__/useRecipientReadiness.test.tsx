import { describe, expect, it } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { useRecipientReadiness } from "@/features/recipient-readiness/hooks/useRecipientReadiness";
import {
  invalidAmountJson,
  sampleJson,
  secretDestinationJson
} from "@/features/recipient-readiness/fixtures/recipientReadiness.fixture";
import { secretSeed } from "@/features/recipient-readiness/fixtures/accounts.fixture";

describe("useRecipientReadiness", () => {
  it("starts idle", () => {
    const { result } = renderHook(() => useRecipientReadiness());
    expect(result.current.state.status).toBe("idle");
  });

  it("reports empty_input for blank text", async () => {
    const { result } = renderHook(() => useRecipientReadiness());
    act(() => {
      result.current.submitText("");
    });
    await waitFor(() => expect(result.current.state.status).toBe("error"));
    expect(result.current.state).toMatchObject({ status: "error", code: "empty_input" });
  });

  it("reviews the sample and then resets without retaining the result", async () => {
    const { result } = renderHook(() => useRecipientReadiness());
    act(() => {
      result.current.submitText(sampleJson);
    });
    await waitFor(() => expect(result.current.state.status).toBe("success"));

    act(() => {
      result.current.reset();
    });
    expect(result.current.state.status).toBe("idle");
  });

  it("keeps a secret seed out of hook state", async () => {
    const { result } = renderHook(() => useRecipientReadiness());
    act(() => {
      result.current.submitText(secretDestinationJson);
    });
    await waitFor(() => expect(result.current.state.status).toBe("error"));
    expect(JSON.stringify(result.current.state)).not.toContain(secretSeed);
  });

  it("surfaces a row-referenced amount error", async () => {
    const { result } = renderHook(() => useRecipientReadiness());
    act(() => {
      result.current.submitText(invalidAmountJson);
    });
    await waitFor(() => expect(result.current.state.status).toBe("error"));
    expect(result.current.state).toMatchObject({
      status: "error",
      code: "invalid_amount"
    });
  });
});
