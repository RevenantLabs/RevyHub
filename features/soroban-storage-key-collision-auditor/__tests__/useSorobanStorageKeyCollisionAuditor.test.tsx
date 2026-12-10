import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useSorobanStorageKeyCollisionAuditor } from "@/features/soroban-storage-key-collision-auditor/hooks/useSorobanStorageKeyCollisionAuditor";
import { syntheticSecretSeed } from "@/features/soroban-storage-key-collision-auditor/fixtures/boundary.fixture";
import { normalCollisionBatchJson } from "@/features/soroban-storage-key-collision-auditor/fixtures/normal.fixture";

describe("useSorobanStorageKeyCollisionAuditor", () => {
  it("transitions state, filters collisions vs unique keys, resets, and redacts secrets", () => {
    const { result } = renderHook(() =>
      useSorobanStorageKeyCollisionAuditor(),
    );
    expect(result.current.state.status).toBe("idle");

    act(() => {
      result.current.submit({ batchText: normalCollisionBatchJson });
    });

    expect(result.current.state.status).toBe("success");
    expect(result.current.visibleGroups).toHaveLength(3);

    act(() => {
      result.current.setFilter("collisions");
    });
    expect(result.current.visibleGroups).toHaveLength(1);

    act(() => {
      result.current.reset();
    });
    expect(result.current.state.status).toBe("idle");

    act(() => {
      result.current.submit({ batchText: syntheticSecretSeed });
    });
    expect(result.current.redactions).toBe(1);
    expect(JSON.stringify(result.current.state)).not.toContain(syntheticSecretSeed);
  });
});
