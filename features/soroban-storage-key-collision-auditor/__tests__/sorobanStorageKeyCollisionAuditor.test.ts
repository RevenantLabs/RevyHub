import { describe, expect, it } from "vitest";
import { auditStorageKeyCollisions } from "@/features/soroban-storage-key-collision-auditor/lib/sorobanStorageKeyCollisionAuditor";
import { normalCollisionBatchJson } from "@/features/soroban-storage-key-collision-auditor/fixtures/normal.fixture";

describe("auditStorageKeyCollisions", () => {
  it("audits valid storage key batches", () => {
    const res = auditStorageKeyCollisions({ batchText: normalCollisionBatchJson });
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.value.collisionGroupCount).toBe(1);
  });

  it("maps invalid JSON batches to malformed_data", () => {
    const res = auditStorageKeyCollisions({ batchText: "[broken" });
    expect(res).toEqual({ ok: false, code: "malformed_data", detail: undefined });
  });
});
