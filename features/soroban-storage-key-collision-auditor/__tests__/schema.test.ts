import { describe, expect, it } from "vitest";
import {
  MAX_BATCH_TEXT_LENGTH,
  parseCollisionAuditInput,
} from "@/features/soroban-storage-key-collision-auditor/schema";
import { syntheticSecretSeed } from "@/features/soroban-storage-key-collision-auditor/fixtures/boundary.fixture";
import { normalCollisionBatchJson } from "@/features/soroban-storage-key-collision-auditor/fixtures/normal.fixture";

describe("soroban-storage-key-collision-auditor schema", () => {
  it("accepts non-empty batches under the byte limit", () => {
    const res = parseCollisionAuditInput({ batchText: normalCollisionBatchJson });
    expect(res.ok).toBe(true);
  });

  it("rejects empty batches, secret seeds, and oversized batches", () => {
    expect(parseCollisionAuditInput({ batchText: "   " })).toEqual({
      ok: false,
      code: "empty_input",
      detail: undefined,
    });
    expect(
      parseCollisionAuditInput({ batchText: syntheticSecretSeed }),
    ).toEqual({
      ok: false,
      code: "invalid_input",
      detail: undefined,
    });
    expect(
      parseCollisionAuditInput({
        batchText: "x".repeat(MAX_BATCH_TEXT_LENGTH + 1),
      }),
    ).toEqual({
      ok: false,
      code: "too_large",
      detail: undefined,
    });
  });
});
