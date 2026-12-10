import { describe, expect, it } from "vitest";
import {
  formatContractShort,
  formatXdrDigest,
} from "@/features/soroban-storage-key-collision-auditor/lib/format";
import {
  NORMAL_CONTRACT_A,
  rawSymbolLedgerKeyXdr,
} from "@/features/soroban-storage-key-collision-auditor/fixtures/normal.fixture";

describe("soroban-storage-key-collision-auditor format", () => {
  it("shortens C... contract IDs and XDR digests without mutating short values", () => {
    expect(formatContractShort(NORMAL_CONTRACT_A)).toContain("...");
    expect(formatContractShort("short")).toBe("short");
    expect(formatXdrDigest(rawSymbolLedgerKeyXdr)).toContain("...");
  });
});
