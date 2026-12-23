import { Keypair } from "@stellar/stellar-sdk";
import { parseSettlementDelayInput } from "@/features/settlement-delay/schema";
import { runSettlementDelay } from "@/features/settlement-delay/lib/settlementDelay";
import type { ParsedRecords, SettlementDelayReport } from "@/features/settlement-delay/types";

/**
 * Deterministic keys and hashes.
 *
 * Issuers are derived from a fixed raw seed: a hand-written Stellar address
 * has the wrong checksum. Hashes are hex, not addresses.
 */
const seed = (byte: number) => Keypair.fromRawEd25519Seed(Buffer.alloc(32, byte));

export const issuerA = seed(1).publicKey();
export const issuerB = seed(2).publicKey();

/** Never passed to anything that renders or stores a value. */
export const secretSeed = seed(3).secret();

export const hashRetry = "11".repeat(32);
export const hashMissing = "22".repeat(32);
export const hashSkew = "33".repeat(32);
export const hashOrdinary = "44".repeat(32);
export const hashOrdinaryB = "55".repeat(32);
export const hashSingle = "66".repeat(32);
export const hashOrphan = "77".repeat(32);
export const hashCase = "aa".repeat(32);

export function documentJson(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

export const retryDocument = {
  submissions: [
    { network: "testnet", hash: hashRetry, submittedAt: "1000" },
    { network: "testnet", hash: hashRetry, submittedAt: "2500" }
  ],
  confirmations: [{ network: "testnet", hash: hashRetry, confirmedAt: "4000", ledger: "12345" }]
};

export const missingConfirmationDocument = {
  submissions: [{ network: "testnet", hash: hashMissing, submittedAt: "2000" }],
  confirmations: [] as unknown[]
};

export const clockSkewDocument = {
  submissions: [{ network: "public", hash: hashSkew, submittedAt: "8000" }],
  confirmations: [{ network: "public", hash: hashSkew, confirmedAt: "7000", ledger: "99" }]
};

export const singleSampleDocument = {
  submissions: [{ network: "testnet", hash: hashSingle, submittedAt: "1000" }],
  confirmations: [{ network: "testnet", hash: hashSingle, confirmedAt: "1500", ledger: "10" }]
};

export const emptyDocument = {
  submissions: [] as unknown[],
  confirmations: [] as unknown[]
};

export const networkMismatchDocument = {
  submissions: [{ network: "testnet", hash: hashOrdinary, submittedAt: "1000" }],
  confirmations: [{ network: "mainnet", hash: hashOrdinary, confirmedAt: "2000" }]
};

export const duplicateConfirmationDocument = {
  submissions: [{ network: "testnet", hash: hashOrdinary, submittedAt: "1000" }],
  confirmations: [
    { network: "testnet", hash: hashOrdinary, confirmedAt: "1800", ledger: "2" },
    { network: "testnet", hash: hashOrdinary, confirmedAt: "2000", ledger: "3" }
  ]
};

export const issuerDocument = {
  submissions: [
    {
      network: "testnet",
      hash: hashOrdinary,
      submittedAt: "1000",
      assetIssuer: issuerA
    }
  ],
  confirmations: [
    {
      network: "testnet",
      hash: hashOrdinary,
      confirmedAt: "1300",
      ledger: "8",
      assetIssuer: issuerA
    }
  ]
};

export const invalidHashDocument = {
  submissions: [{ network: "testnet", hash: "not-a-hash", submittedAt: "1000" }],
  confirmations: [] as unknown[]
};

export const secretFieldDocument = {
  submissions: [{ network: "testnet", hash: hashOrdinary, submittedAt: "1000", assetIssuer: secretSeed }],
  confirmations: [] as unknown[]
};

export const retryJson = documentJson(retryDocument);
export const missingJson = documentJson(missingConfirmationDocument);
export const skewJson = documentJson(clockSkewDocument);
export const singleJson = documentJson(singleSampleDocument);
export const emptyJson = documentJson(emptyDocument);
export const invalidHashJson = documentJson(invalidHashDocument);
export const secretFieldJson = documentJson(secretFieldDocument);

export function parseOrThrow(json: string): ParsedRecords {
  const parsed = parseSettlementDelayInput(json);
  if (!parsed.ok) {
    throw new Error(`fixture failed to parse: ${parsed.code}`);
  }
  return parsed.value;
}

export function reportOrThrow(json: string): SettlementDelayReport {
  const report = runSettlementDelay(parseOrThrow(json));
  if (!report.ok) {
    throw new Error(`fixture failed to report: ${report.code}`);
  }
  return report.value;
}

export const singleSampleReport = reportOrThrow(singleJson);
export const retryReport = reportOrThrow(retryJson);
