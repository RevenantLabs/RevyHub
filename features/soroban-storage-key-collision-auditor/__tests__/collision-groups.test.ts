import { describe, expect, it } from "vitest";
import { groupKeyCollisions } from "@/features/soroban-storage-key-collision-auditor/lib/collision-groups";
import { canonicalizeStorageKeyBatch } from "@/features/soroban-storage-key-collision-auditor/lib/key-canonicalization";
import { boundaryBatchJson } from "@/features/soroban-storage-key-collision-auditor/fixtures/boundary.fixture";
import { normalCollisionBatchJson } from "@/features/soroban-storage-key-collision-auditor/fixtures/normal.fixture";

describe("collision-groups", () => {
  it("groups true collisions while preserving separate durability and contract namespaces", () => {
    const grouped = groupKeyCollisions(
      canonicalizeStorageKeyBatch(normalCollisionBatchJson),
    );
    expect(grouped.collisionGroupCount).toBe(1);
    expect(grouped.uniqueGroupCount).toBe(2);
    expect(grouped.groups[0]?.sourceRows.map((r) => r.rowId)).toEqual([
      "row-xdr-a",
      "row-typed-a",
    ]);
  });

  it("does not collide symbol and string keys with identical display text", () => {
    const grouped = groupKeyCollisions(
      canonicalizeStorageKeyBatch(boundaryBatchJson),
    );
    expect(grouped.collisionGroupCount).toBe(1); // nested vec rows only
    expect(grouped.uniqueGroupCount).toBe(2); // sym("vault") & str("vault")
    expect(grouped.invalidCount).toBe(1);
  });
});
