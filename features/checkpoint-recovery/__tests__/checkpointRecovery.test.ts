import { expect, it } from "vitest";
import { parseInput } from "../schema";
import { analyze } from "../lib/checkpointRecovery";
import { sampleInput } from "../fixtures/checkpointRecovery.fixture";
it("keeps the supplied network identity in the derived report", () => {
  const parsed = parseInput(sampleInput);
  if (!parsed.ok) throw Error(parsed.code);
  const result = analyze(parsed.value);
  expect(result.ok && result.value.network).toBe("testnet");
});
