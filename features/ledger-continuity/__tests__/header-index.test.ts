import { describe, expect, it } from "vitest";
import { parseLedgerContinuityInput } from "@/features/ledger-continuity/schema";
import { indexHeaders } from "@/features/ledger-continuity/lib/header-index";
import { sampleText } from "@/features/ledger-continuity/fixtures/ledgerContinuity.fixture";

describe("header index", () => {
  it("sorts shuffled rows, separates networks and identifies duplicates and forks", () => {
    const parsed = parseLedgerContinuityInput(sampleText);
    if (!parsed.ok) throw Error("fixture invalid");
    const groups = indexHeaders([...parsed.value, { ...parsed.value[0], network: "mainnet", row: 6 }]);
    expect([...groups.keys()]).toEqual(["mainnet", "testnet"]);
    expect(groups.get("testnet")?.map((group) => group.sequence)).toEqual(["100", "102", "104"]);
    expect(groups.get("testnet")?.[1]).toMatchObject({ duplicateRows: [3], conflict: true });
    expect(groups.get("testnet")?.[1].variants.map((x) => x.row)).toEqual([1, 4]);
  });
  it("preserves sequences beyond JavaScript safe integer range", () => {
    const hash = "a".repeat(64);
    const parsed = parseLedgerContinuityInput(JSON.stringify([{ network: "testnet", sequence: "9007199254740993", hash, prev_hash: hash }]));
    expect(parsed.ok && indexHeaders(parsed.value).get("testnet")?.[0].sequence).toBe("9007199254740993");
  });
});
