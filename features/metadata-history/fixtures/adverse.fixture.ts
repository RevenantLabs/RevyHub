import { otherIssuer, sampleIssuer } from "@/features/metadata-history/fixtures/metadataHistory.fixture";

export const ambiguousDuplicateJson = JSON.stringify(
  {
    code: "USDC",
    issuer: sampleIssuer,
    exports: [
      {
        exportedAt: "2026-01-01",
        toml: [
          "[[CURRENCIES]]",
          'code = "USDC"',
          `issuer = "${sampleIssuer}"`,
          'name = "USD Coin"',
          'desc = "First declaration"',
          'image = "https://example.com/a.png"',
          'status = "live"'
        ].join("\n")
      },
      {
        exportedAt: "2026-02-01",
        toml: [
          "[[CURRENCIES]]",
          'code = "USDC"',
          `issuer = "${sampleIssuer}"`,
          'name = "USD Coin"',
          'desc = "Duplicate A"',
          'status = "live"',
          "",
          "[[CURRENCIES]]",
          'code = "USDC"',
          `issuer = "${sampleIssuer}"`,
          'name = "USD Coin"',
          'desc = "Duplicate B"',
          'status = "test"'
        ].join("\n")
      }
    ]
  },
  null,
  2
);

export const emptyMatchJson = JSON.stringify(
  {
    code: "USDC",
    issuer: sampleIssuer,
    exports: [
      {
        exportedAt: "2026-01-01",
        toml: ["[[CURRENCIES]]", 'code = "EURC"', `issuer = "${otherIssuer}"`, 'name = "Euro Coin"'].join(
          "\n"
        )
      },
      {
        exportedAt: "2026-02-01",
        toml: ["[[CURRENCIES]]", 'code = "EURC"', `issuer = "${otherIssuer}"`, 'name = "Euro Coin"'].join(
          "\n"
        )
      }
    ]
  },
  null,
  2
);

export const missingImageVsEmptyImage = {
  missing: ["[[CURRENCIES]]", 'code = "USDC"', `issuer = "${sampleIssuer}"`, 'name = "USD Coin"'].join(
    "\n"
  ),
  empty: [
    "[[CURRENCIES]]",
    'code = "USDC"',
    `issuer = "${sampleIssuer}"`,
    'name = "USD Coin"',
    'image = ""'
  ].join("\n")
};

export const malformedTomlJson = JSON.stringify({
  code: "USDC",
  issuer: sampleIssuer,
  exports: [
    {
      exportedAt: "2026-01-01",
      toml: ["[[CURRENCIES]]", 'code = "USDC"', "issuer"].join("\n")
    }
  ]
});
