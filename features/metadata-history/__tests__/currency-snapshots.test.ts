import { describe, expect, it } from "vitest";
import { parseCurrencyToml } from "@/features/metadata-history/lib/toml-currency-parser";
import { buildCurrencySnapshots, matchSnapshot } from "@/features/metadata-history/lib/currency-snapshots";
import { missingImageVsEmptyImage } from "@/features/metadata-history/fixtures/adverse.fixture";
import { otherIssuer, sampleIssuer } from "@/features/metadata-history/fixtures/metadataHistory.fixture";

function parse(toml: string, id = "2026-01-01") {
  const result = parseCurrencyToml(toml, id, "exports[0].toml");
  expect(result.ok).toBe(true);
  if (!result.ok) throw new Error("parse failed");
  return result.value.declarations;
}

describe("currency snapshots", () => {
  it("matches by exact code and issuer", () => {
    const declarations = parse(
      [
        "[[CURRENCIES]]",
        'code = "USDC"',
        `issuer = "${sampleIssuer}"`,
        'name = "USD Coin"'
      ].join("\n")
    );
    const snapshot = matchSnapshot("2026-01-01", "2026-01-01", declarations, "USDC", sampleIssuer);
    expect(snapshot.match.kind).toBe("unique");
    expect(snapshot.match.declarations).toHaveLength(1);
  });

  it("does not match the same code with a different issuer", () => {
    const declarations = parse(
      ["[[CURRENCIES]]", 'code = "USDC"', `issuer = "${otherIssuer}"`, 'name = "Other"'].join("\n")
    );
    const snapshot = matchSnapshot("2026-01-01", "2026-01-01", declarations, "USDC", sampleIssuer);
    expect(snapshot.match.kind).toBe("absent");
    expect(snapshot.exclusions[0]?.reason).toBe("issuer_mismatch");
  });

  it("preserves a missing image as distinct from an empty string", () => {
    const missing = parse(missingImageVsEmptyImage.missing)[0];
    const empty = parse(missingImageVsEmptyImage.empty)[0];
    expect(missing.fields.image).toEqual({ presence: "missing", value: null });
    expect(empty.fields.image).toEqual({ presence: "empty", value: "" });
  });

  it("keeps duplicate declarations as separate matches", () => {
    const declarations = parse(
      [
        "[[CURRENCIES]]",
        'code = "USDC"',
        `issuer = "${sampleIssuer}"`,
        'desc = "A"',
        "",
        "[[CURRENCIES]]",
        'code = "USDC"',
        `issuer = "${sampleIssuer}"`,
        'desc = "B"'
      ].join("\n")
    );
    expect(declarations).toHaveLength(2);
    const snapshot = matchSnapshot("2026-02-01", "2026-02-01", declarations, "USDC", sampleIssuer);
    expect(snapshot.match.kind).toBe("ambiguous");
    expect(snapshot.match.declarations.map((item) => item.fields.desc.value)).toEqual(["A", "B"]);
  });

  it("records a missing identity as an exclusion instead of a match", () => {
    const declarations = parse(["[[CURRENCIES]]", 'code = "USDC"', 'name = "No issuer"'].join("\n"));
    const snapshot = matchSnapshot("2026-01-01", "2026-01-01", declarations, "USDC", sampleIssuer);
    expect(snapshot.match.kind).toBe("absent");
    expect(snapshot.exclusions[0]?.reason).toBe("missing_identity");
  });

  it("orders snapshots by export date", () => {
    const first = parse(
      ["[[CURRENCIES]]", 'code = "USDC"', `issuer = "${sampleIssuer}"`].join("\n"),
      "2026-03-01"
    );
    const second = parse(
      ["[[CURRENCIES]]", 'code = "USDC"', `issuer = "${sampleIssuer}"`].join("\n"),
      "2026-01-01"
    );
    const snapshots = buildCurrencySnapshots(
      [
        { id: "2026-03-01", exportedAt: "2026-03-01", declarations: first },
        { id: "2026-01-01", exportedAt: "2026-01-01", declarations: second }
      ],
      "USDC",
      sampleIssuer
    );
    expect(snapshots.map((item) => item.exportedAt)).toEqual(["2026-01-01", "2026-03-01"]);
  });
});
