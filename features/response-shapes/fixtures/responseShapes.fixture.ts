import { Keypair } from "@stellar/stellar-sdk";
import type { ExpectedFinding } from "@/features/response-shapes/types";

const seed = (byte: number) => Keypair.fromRawEd25519Seed(Buffer.alloc(32, byte));

/** Deterministic public keys. Hand-typed addresses have wrong checksums. */
export const accountA = seed(1).publicKey();
export const accountB = seed(2).publicKey();
export const signerA = seed(3).publicKey();

export const NETWORK = "Test SDF Network ; September 2015";

export const ACCOUNTS_ENDPOINT = "GET /accounts/{account_id}";
export const PAYMENTS_ENDPOINT = "GET /accounts/{account_id}/payments";
export const FEE_STATS_ENDPOINT = "GET /fee_stats";

/**
 * Annotated sample: two Horizon-shaped account responses, a mixed payments
 * page, and a fee-stats sample that exists only on the baseline.
 *
 * Sequence `9007199254740993` is larger than `Number.MAX_SAFE_INTEGER` and is
 * stored as a JSON string, matching Horizon. The same digits also appear as a
 * JSON number on the payments page so the parser's exact-integer path is used.
 */
export const annotatedSample = {
  network: NETWORK,
  baseline: [
    {
      id: "baseline-account-full",
      endpoint: ACCOUNTS_ENDPOINT,
      body: {
        id: accountA,
        sequence: "9007199254740993",
        paging_token: "9007199254740993",
        last_modified_time: "2024-01-02T00:00:00Z",
        balances: [{ asset_type: "native", balance: "25.0000000" }],
        signers: [{ key: signerA, weight: 1 }],
        flags: { auth_required: false }
      }
    },
    {
      id: "baseline-account-empty-balances",
      endpoint: ACCOUNTS_ENDPOINT,
      body: {
        id: accountB,
        sequence: "101",
        paging_token: "101",
        last_modified_time: "2024-01-03T00:00:00Z",
        balances: [],
        signers: [{ key: signerA, weight: 1 }],
        flags: { auth_required: false }
      }
    },
    {
      id: "baseline-payments-mixed",
      endpoint: PAYMENTS_ENDPOINT,
      body: {
        _embedded: {
          records: [{ id: "1", amount: "1.0000000", ledger: "9007199254740993" }, "skipped"]
        }
      }
    },
    {
      id: "baseline-fee-stats",
      endpoint: FEE_STATS_ENDPOINT,
      body: { last_ledger: "123", max_fee: { mode: 100 } }
    }
  ],
  candidate: [
    {
      id: "candidate-account-full",
      endpoint: ACCOUNTS_ENDPOINT,
      body: {
        id: accountA,
        sequence: "9007199254740993",
        last_modified_time: null,
        home_domain: "example.com",
        memo: null,
        balances: [
          {
            asset_type: "native",
            balance: "25.0000000",
            buying_liabilities: "0.0000000"
          }
        ],
        signers: [{ key: signerA, weight: "1" }],
        flags: { auth_required: false }
      }
    },
    {
      id: "candidate-account-empty-balances",
      endpoint: ACCOUNTS_ENDPOINT,
      body: {
        id: accountB,
        sequence: "101",
        last_modified_time: "2024-01-03T00:00:00Z",
        memo: null,
        balances: [],
        signers: [{ key: signerA, weight: "1" }],
        flags: { auth_required: false, auth_clawback_enabled: true }
      }
    },
    {
      id: "candidate-payments",
      endpoint: PAYMENTS_ENDPOINT,
      body: {
        _embedded: {
          records: [{ id: "1", amount: 1, ledger: "9007199254740993" }]
        }
      }
    }
  ]
} as const;

export const annotatedSampleText = JSON.stringify(annotatedSample, null, 2);

/** Findings the annotated sample must produce, used by exact-outcome tests. */
export const annotatedExpectedFindings: ExpectedFinding[] = [
  { kind: "absent", endpoint: ACCOUNTS_ENDPOINT, path: "paging_token" },
  { kind: "nullable", endpoint: ACCOUNTS_ENDPOINT, path: "last_modified_time" },
  { kind: "newly_observed", endpoint: ACCOUNTS_ENDPOINT, path: "home_domain" },
  { kind: "newly_observed", endpoint: ACCOUNTS_ENDPOINT, path: "memo" },
  { kind: "newly_observed", endpoint: ACCOUNTS_ENDPOINT, path: "balances[].buying_liabilities" },
  { kind: "newly_observed", endpoint: ACCOUNTS_ENDPOINT, path: "flags.auth_clawback_enabled" },
  { kind: "type_changing", endpoint: ACCOUNTS_ENDPOINT, path: "signers[].weight" },
  { kind: "type_changing", endpoint: PAYMENTS_ENDPOINT, path: "_embedded.records[].amount" },
  { kind: "type_changing", endpoint: PAYMENTS_ENDPOINT, path: "_embedded.records[]" }
];

export const identicalBundle = {
  network: NETWORK,
  baseline: [
    {
      id: "same-a",
      endpoint: ACCOUNTS_ENDPOINT,
      body: { id: accountA, sequence: "1", balances: [{ asset_type: "native", balance: "1.0000000" }] }
    },
    {
      id: "same-b",
      endpoint: ACCOUNTS_ENDPOINT,
      body: { id: accountB, sequence: "2", balances: [{ asset_type: "native", balance: "2.0000000" }] }
    }
  ],
  candidate: [
    {
      id: "same-a-next",
      endpoint: ACCOUNTS_ENDPOINT,
      body: { id: accountA, sequence: "1", balances: [{ asset_type: "native", balance: "1.0000000" }] }
    },
    {
      id: "same-b-next",
      endpoint: ACCOUNTS_ENDPOINT,
      body: { id: accountB, sequence: "2", balances: [{ asset_type: "native", balance: "2.0000000" }] }
    }
  ]
};

export const identicalBundleText = JSON.stringify(identicalBundle, null, 2);
