import { describe, expect, it } from "vitest";
import { destinationLabel, sourceLabel } from "@/features/alias-conflicts/lib/format";
import { parseContactExport } from "@/features/alias-conflicts/lib/contact-identity";
import { firstAddress } from "@/features/alias-conflicts/fixtures/aliasConflicts.fixture";
describe("format", () => it("shows the source and exact muxed ID", () => {
  const parsed = parseContactExport(JSON.stringify({ network: "testnet", contacts: [{ alias: "a", address: firstAddress, muxedId: "9007199254740993" }] }), 1);
  if (!parsed.ok) throw new Error(parsed.code);
  expect(sourceLabel(parsed.value.contacts[0])).toBe("Export 1, row 1");
  expect(destinationLabel(parsed.value.contacts[0])).toContain("9007199254740993");
}));
