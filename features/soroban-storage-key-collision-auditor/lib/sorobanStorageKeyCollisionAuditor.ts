import { err, ok, type Result } from "@/core/result/result";
import { groupKeyCollisions } from "@/features/soroban-storage-key-collision-auditor/lib/collision-groups";
import { canonicalizeStorageKeyBatch } from "@/features/soroban-storage-key-collision-auditor/lib/key-canonicalization";
import { mapKeyCollisionError } from "@/features/soroban-storage-key-collision-auditor/lib/sorobanStorageKeyCollisionAuditor.errors";
import type {
  CollisionAuditErrorCode,
  StorageKeyCollisionResult,
  ValidatedCollisionAuditInput,
} from "@/features/soroban-storage-key-collision-auditor/types";

export function auditStorageKeyCollisions(
  input: ValidatedCollisionAuditInput,
): Result<StorageKeyCollisionResult, CollisionAuditErrorCode> {
  try {
    const canonicalized = canonicalizeStorageKeyBatch(input.batchText);
    return ok(groupKeyCollisions(canonicalized));
  } catch (error) {
    return err(mapKeyCollisionError(error));
  }
}
