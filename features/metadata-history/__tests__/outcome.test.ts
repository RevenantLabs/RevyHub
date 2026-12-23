import { describe, expect, it } from "vitest";
import { parseMetadataHistoryInput } from "@/features/metadata-history/schema";
import { runMetadataHistory } from "@/features/metadata-history/lib/metadataHistory";
import { sampleIssuer } from "@/features/metadata-history/fixtures/metadataHistory.fixture";

describe("result kinds", () => {
  it("returns an empty result when unique matches do not change", () => {
    const toml = [
      "[[CURRENCIES]]",
      'code = "USDC"',
      `issuer = "${sampleIssuer}"`,
      'name = "USD Coin"',
      'desc = "Same"',
      'image = "https://example.com/usdc.png"',
      'status = "live"'
    ].join("\n");
    const parsed = parseMetadataHistoryInput(
      JSON.stringify({
        code: "USDC",
        issuer: sampleIssuer,
        exports: [
          { exportedAt: "2026-01-01", toml },
          { exportedAt: "2026-02-01", toml }
        ]
      })
    );
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const result = runMetadataHistory(parsed.value);
    expect(result.ok && result.value.kind).toBe("empty");
  });
});
