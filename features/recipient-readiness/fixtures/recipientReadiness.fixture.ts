import { runRecipientReadiness } from "@/features/recipient-readiness/lib/recipientReadiness";
import { parseRecipientReadinessInput } from "@/features/recipient-readiness/schema";
import {
  alice,
  assetCode,
  bob,
  carol,
  dave,
  erin,
  issuer,
  secretSeed
} from "@/features/recipient-readiness/fixtures/accounts.fixture";
import type { ReadinessReport } from "@/features/recipient-readiness/types";

function trustline(options: {
  balance: string;
  limit: string;
  buying: string;
  authorized: boolean;
  maintain?: boolean;
}) {
  return {
    asset_code: assetCode,
    asset_issuer: issuer,
    balance: options.balance,
    limit: options.limit,
    buying_liabilities: options.buying,
    selling_liabilities: "0.0000000",
    is_authorized: options.authorized,
    is_authorized_to_maintain_liabilities: options.maintain ?? false
  };
}

/**
 * Annotated sample covering the acceptance cases.
 *
 * Alice has 7 units of room after buying liabilities and receives 3.
 * Bob has room for 10: 6 then 6 each fit alone, together they do not.
 * Carol's trustline is restricted. Dave has no snapshot. The issuer can
 * receive a return. Erin has a snapshot but no CREDIT trustline.
 */
export const sampleDocument = {
  asset: { code: assetCode, issuer },
  payments: [
    { destination: alice, amount: "3.0000000" },
    { destination: bob, amount: "6.0000000" },
    { destination: bob, amount: "6.0000000" },
    { destination: carol, amount: "1.0000000" },
    { destination: dave, amount: "1.0000000" },
    { destination: issuer, amount: "1.0000000" },
    { destination: erin, amount: "1.0000000" }
  ],
  snapshots: [
    {
      accountId: alice,
      balances: [trustline({ balance: "2.0000000", limit: "10.0000000", buying: "1.0000000", authorized: true })]
    },
    {
      accountId: bob,
      balances: [trustline({ balance: "0.0000000", limit: "10.0000000", buying: "0.0000000", authorized: true })]
    },
    {
      accountId: carol,
      balances: [
        trustline({
          balance: "0.0000000",
          limit: "100.0000000",
          buying: "0.0000000",
          authorized: false,
          maintain: true
        })
      ]
    },
    {
      accountId: erin,
      balances: []
    }
  ]
};

export const sampleJson = JSON.stringify(sampleDocument, null, 2);

export const emptyPaymentsJson = JSON.stringify(
  {
    asset: { code: assetCode, issuer },
    payments: [],
    snapshots: []
  },
  null,
  2
);

export const invalidAmountJson = JSON.stringify(
  {
    asset: { code: assetCode, issuer },
    payments: [{ destination: alice, amount: "1.12345678" }],
    snapshots: [
      {
        accountId: alice,
        balances: [trustline({ balance: "0.0000000", limit: "10.0000000", buying: "0.0000000", authorized: true })]
      }
    ]
  },
  null,
  2
);

export const secretDestinationJson = JSON.stringify(
  {
    asset: { code: assetCode, issuer },
    payments: [{ destination: secretSeed, amount: "1.0000000" }],
    snapshots: []
  },
  null,
  2
);

export const cumulativeCapacityJson = JSON.stringify(
  {
    asset: { code: assetCode, issuer },
    payments: [
      { destination: bob, amount: "6.0000000" },
      { destination: bob, amount: "6.0000000" }
    ],
    snapshots: [
      {
        accountId: bob,
        balances: [trustline({ balance: "0.0000000", limit: "10.0000000", buying: "0.0000000", authorized: true })]
      }
    ]
  },
  null,
  2
);

export const restrictedTrustlineJson = JSON.stringify(
  {
    asset: { code: assetCode, issuer },
    payments: [{ destination: carol, amount: "1.0000000" }],
    snapshots: [
      {
        accountId: carol,
        balances: [
          trustline({
            balance: "0.0000000",
            limit: "100.0000000",
            buying: "0.0000000",
            authorized: false
          })
        ]
      }
    ]
  },
  null,
  2
);

export const missingSnapshotJson = JSON.stringify(
  {
    asset: { code: assetCode, issuer },
    payments: [{ destination: dave, amount: "1.0000000" }],
    snapshots: []
  },
  null,
  2
);

function expectReport(raw: string): ReadinessReport {
  const parsed = parseRecipientReadinessInput(raw);
  if (!parsed.ok) {
    throw new Error(`fixture failed to parse: ${parsed.code}`);
  }
  const report = runRecipientReadiness(parsed.value);
  if (!report.ok) {
    throw new Error(`fixture failed to review: ${report.code}`);
  }
  return report.value;
}

export const sampleReport = expectReport(sampleJson);

export const expectedSampleVerdicts = [
  "ready",
  "ready",
  "capacity_shortfall",
  "authorization_blocker",
  "missing_snapshot",
  "issuer_return",
  "missing_trustline"
] as const;
