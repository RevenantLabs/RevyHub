import { describe, expect, it } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useSponsorshipChain } from "@/features/sponsorship-chain/hooks/useSponsorshipChain";
import { sampleJson } from "@/features/sponsorship-chain/fixtures/sponsorshipChain.fixture";
describe("useSponsorshipChain", () => {
  it("starts idle, checks, then clears old results", () => {
    const { result } = renderHook(() => useSponsorshipChain());
    expect(result.current.state.status).toBe("idle");
    act(() => result.current.submit(sampleJson));
    expect(result.current.state.status).toBe("success");
    act(() => result.current.reset());
    expect(result.current.state.status).toBe("idle");
  });
  it("redacts a seed", () => {
    const { result } = renderHook(() => useSponsorshipChain());
    act(() => result.current.submit("S" + "A".repeat(55)));
    expect(result.current.state.status).toBe("error");
    expect(result.current.redactions).toBe(1);
  });
});
