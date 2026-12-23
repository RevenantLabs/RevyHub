import { describe, expect, it } from "vitest";
import { parseCurrencyToml } from "@/features/metadata-history/lib/toml-currency-parser";
import { sampleIssuer } from "@/features/metadata-history/fixtures/metadataHistory.fixture";

describe("parseCurrencyToml", () => {
  it("ignores tables that are not currencies", () => {
    const result = parseCurrencyToml(
      ['DOCUMENTATION', 'ORG_NAME = "Example"', "", "[[CURRENCIES]]", 'code = "USDC"', `issuer = "${sampleIssuer}"`].join(
        "\n"
      ),
      "2026-01-01",
      "exports[0].toml"
    );
    expect(result.ok && result.value.declarations).toHaveLength(1);
  });

  it("returns a line reference for a malformed row", () => {
    const result = parseCurrencyToml(
      ["[[CURRENCIES]]", 'code = "USDC"', "issuer"].join("\n"),
      "2026-01-01",
      "exports[0].toml"
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("malformed_toml");
    expect(result.detail?.issues[0]?.line).toBe(3);
  });
});
