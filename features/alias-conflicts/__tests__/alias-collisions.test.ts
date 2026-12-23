import { describe, expect, it } from "vitest";
import { parseAliasInput } from "@/features/alias-conflicts/schema";
import { detectAliasCollisions } from "@/features/alias-conflicts/lib/alias-collisions";
import { firstAddress, secondAddress, sampleFirst, sampleSecond } from "@/features/alias-conflicts/fixtures/aliasConflicts.fixture";
import { adverseFirst, adverseSecond } from "@/features/alias-conflicts/fixtures/adverse.fixture";
const exportOf = (network: string, contacts: unknown[]) => JSON.stringify({ network, contacts });
function analyze(first: string, second: string) { const parsed = parseAliasInput({ first, second }); if (!parsed.ok) throw new Error(parsed.code); return detectAliasCollisions(parsed.value); }
describe("alias collisions", () => {
  it("reports the annotated sample as one collision and two alternate-label destinations", () => {
    const result = analyze(sampleFirst, sampleSecond);
    expect(result.aliasConflicts.map((item) => item.label)).toEqual(["treasury"]);
    expect(result.destinationLabels).toHaveLength(2);
    expect(result.incomplete).toBe(false);
  });
  it("matches case and Unicode normalization without overwriting original aliases", () => {
    const result = analyze(exportOf("testnet", [{ alias: "ÉQUIPE", address: firstAddress }]), exportOf("testnet", [{ alias: "e\u0301quipe", address: secondAddress }]));
    expect(result.aliasConflicts).toHaveLength(1);
    expect(result.aliasConflicts[0].contacts.map((item) => item.alias)).toEqual(["ÉQUIPE", "e\u0301quipe"]);
  });
  it("keeps shared base keys with distinct muxed IDs separate", () => {
    const result = analyze(adverseFirst, adverseSecond);
    expect(result.aliasConflicts).toHaveLength(1);
    expect(result.destinationLabels).toHaveLength(0);
  });
  it("does not conflate the same address across networks", () => {
    const result = analyze(exportOf("testnet", [{ alias: "Desk", address: firstAddress }]), exportOf("mainnet", [{ alias: "Desk", address: firstAddress }]));
    expect(result.aliasConflicts).toHaveLength(1);
    expect(result.destinationLabels).toHaveLength(0);
  });
  it("distinguishes empty evidence and excludes repeated rows", () => {
    const result = analyze(exportOf("testnet", [{ alias: "Desk", address: firstAddress }, { alias: "desk", address: firstAddress }]), exportOf("mainnet", []));
    expect(result.excluded).toHaveLength(1);
    expect(result.incomplete).toBe(true);
  });
  it("returns a complete empty result when two valid books have no overlaps", () => {
    const result = analyze(exportOf("testnet", [{ alias: "Alice", address: firstAddress }]), exportOf("testnet", [{ alias: "Bob", address: secondAddress }]));
    expect(result.incomplete).toBe(false);
    expect(result.aliasConflicts).toEqual([]);
    expect(result.destinationLabels).toEqual([]);
  });
});
