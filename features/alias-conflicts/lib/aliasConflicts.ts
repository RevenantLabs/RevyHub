import { ok } from "@/core/result/result";
import { detectAliasCollisions } from "@/features/alias-conflicts/lib/alias-collisions";
import type { AliasInput } from "@/features/alias-conflicts/types";

export function runAliasConflicts(input: AliasInput) { return ok(detectAliasCollisions(input)); }
