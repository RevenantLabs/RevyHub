import { describe, expect, it } from "vitest";
import { parseAliasInput } from "@/features/alias-conflicts/schema";
import { runAliasConflicts } from "@/features/alias-conflicts/lib/aliasConflicts";
import { sampleFirst, sampleSecond } from "@/features/alias-conflicts/fixtures/aliasConflicts.fixture";

describe("runAliasConflicts", () => {
  it("returns the classified sample", () => {
    const parsed = parseAliasInput({ first: sampleFirst, second: sampleSecond });
    if (!parsed.ok) throw new Error(parsed.code);
    const result = runAliasConflicts(parsed.value);
    expect(result.value.aliasConflicts).toHaveLength(1);
    expect(result.value.destinationLabels).toHaveLength(2);
  });
});
