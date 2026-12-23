/**
 * Small annotated sample used by Load sample.
 *
 * Export 2 removes the icon and empties the description. Export 3 restores
 * the description. A second currency row is present so matching can exclude it.
 */
export function buildAnnotatedSample(issuer: string, otherIssuer: string): string {
  const document = {
    annotation:
      "Three dated stellar.toml exports for USDC. 2026-02-01 drops the icon and empties desc. 2026-03-01 restores desc. status=live is declared metadata only.",
    expectedOutput:
      "image removed on 2026-02-01; desc emptied on 2026-02-01 then restored on 2026-03-01; EURC excluded because the issuer does not match.",
    code: "USDC",
    issuer,
    exports: [
      {
        exportedAt: "2026-01-01",
        annotation: "Baseline: name, desc, image and status are all present.",
        toml: [
          "[[CURRENCIES]]",
          'code = "USDC"',
          `issuer = "${issuer}"`,
          'name = "USD Coin"',
          'desc = "A dollar stablecoin"',
          'image = "https://example.com/usdc.png"',
          'status = "live"',
          "",
          "[[CURRENCIES]]",
          'code = "EURC"',
          `issuer = "${otherIssuer}"`,
          'name = "Euro Coin"',
          'desc = "A euro stablecoin"',
          'status = "live"'
        ].join("\n")
      },
      {
        exportedAt: "2026-02-01",
        annotation: "Icon key omitted. Description declared as an empty string.",
        toml: [
          "[[CURRENCIES]]",
          'code = "USDC"',
          `issuer = "${issuer}"`,
          'name = "USD Coin"',
          'desc = ""',
          'status = "live"'
        ].join("\n")
      },
      {
        exportedAt: "2026-03-01",
        annotation: "Description restored to the original sentence. Icon still omitted.",
        toml: [
          "[[CURRENCIES]]",
          'code = "USDC"',
          `issuer = "${issuer}"`,
          'name = "USD Coin"',
          'desc = "A dollar stablecoin"',
          'status = "live"'
        ].join("\n")
      }
    ]
  };

  return `${JSON.stringify(document, null, 2)}\n`;
}
