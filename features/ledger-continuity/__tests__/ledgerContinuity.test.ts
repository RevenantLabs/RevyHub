import { expect, it } from "vitest";
import { parseLedgerContinuityInput } from "@/features/ledger-continuity/schema";
import { buildContinuityReport } from "@/features/ledger-continuity/lib/ledgerContinuity";
const a = "a".repeat(64), b = "b".repeat(64);
it("keeps identical sequences in different networks independent", () => {
  const input = parseLedgerContinuityInput(JSON.stringify([
    { network: "testnet", sequence: "1", hash: a, prev_hash: a },
    { network: "mainnet", sequence: "1", hash: b, prev_hash: b }
  ]));
  if (!input.ok) throw Error("invalid fixture");
  const report = buildContinuityReport(input.value);
  expect(report.networks).toHaveLength(2);
  expect(report.conflictCount).toBe(0);
  expect(report.evidence).toBe("incomplete");
});
