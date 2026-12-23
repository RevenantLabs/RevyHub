import { describe, expect, it } from "vitest";
import { parseChainInput } from "@/features/sponsorship-chain/schema";
import { runSponsorshipChain } from "@/features/sponsorship-chain/lib/sponsorshipChain";
import { sampleJson } from "@/features/sponsorship-chain/fixtures/sponsorshipChain.fixture";

describe("runSponsorshipChain", () => {
  it("checks a parsed sample without a request", () => {
    const parsed = parseChainInput(sampleJson);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(runSponsorshipChain(parsed.value)).toMatchObject({ ok: true, value: { status: "complete" } });
  });
});
