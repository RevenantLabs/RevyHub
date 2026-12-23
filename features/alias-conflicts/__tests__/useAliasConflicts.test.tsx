import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useAliasConflicts } from "@/features/alias-conflicts/hooks/useAliasConflicts";
import { sampleFirst, sampleSecond } from "@/features/alias-conflicts/fixtures/aliasConflicts.fixture";
describe("useAliasConflicts", () => {
  it("clears old results after input changes", () => {
    const { result } = renderHook(() => useAliasConflicts());
    act(() => result.current.submit({ first: sampleFirst, second: sampleSecond }));
    expect(result.current.state.status).toBe("success");
    act(() => result.current.clear());
    expect(result.current.state).toEqual({ status: "idle" });
  });
});
