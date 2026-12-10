import {
  FeeBumpTransaction,
  StrKey,
  Transaction,
  TransactionBuilder,
  xdr,
} from "@stellar/stellar-sdk";
import { TtlComparatorError } from "@/features/ttl-extension-cost-comparator/lib/ttlExtensionCostComparator.errors";
import { containsSecretSeed } from "@/features/ttl-extension-cost-comparator/schema";
import type {
  CanonicalFootprintKey,
  FootprintDiffSummary,
  NormalizedSimulationMetrics,
} from "@/features/ttl-extension-cost-comparator/types";

function asBigIntString(val: unknown): string | null {
  if (typeof val === "bigint") return val.toString();
  if (typeof val === "number" && Number.isInteger(val) && val >= 0) {
    return String(val);
  }
  if (typeof val === "string" && /^\d+$/.test(val.trim())) {
    return val.trim();
  }
  return null;
}

function describeLedgerKey(lk: xdr.LedgerKey): string {
  const sw = lk.switch().name;
  if (sw === "contractData") {
    const cd = lk.contractData();
    const addr = cd.contract();
    const cid =
      addr.switch().name === "scAddressTypeContract"
        ? StrKey.encodeContract(Buffer.from(addr.contractId()))
        : addr.switch().name;
    return `contractData(${cid.slice(0, 8)}..., ${cd.durability().name}, ${cd.key().switch().name})`;
  }
  if (sw === "contractCode") {
    const hex = Buffer.from(lk.contractCode().hash()).toString("hex");
    return `contractCode(${hex.slice(0, 12)}...)`;
  }
  if (sw === "ttl") {
    const hex = Buffer.from(lk.ttl().keyHash()).toString("hex");
    return `ttl(${hex.slice(0, 12)}...)`;
  }
  return sw;
}

function extractFootprintFromResources(
  resources: xdr.SorobanResources,
): CanonicalFootprintKey[] {
  const keys: CanonicalFootprintKey[] = [];
  const fp = resources.footprint();

  for (const lk of fp.readOnly()) {
    keys.push({
      canonicalKeyBase64: lk.toXDR("base64"),
      access: "readOnly",
      keyType: lk.switch().name,
      label: describeLedgerKey(lk),
    });
  }

  for (const lk of fp.readWrite()) {
    keys.push({
      canonicalKeyBase64: lk.toXDR("base64"),
      access: "readWrite",
      keyType: lk.switch().name,
      label: describeLedgerKey(lk),
    });
  }

  return keys;
}

function unwrapInnerTransaction(
  parsedTx: Transaction | FeeBumpTransaction,
): Transaction {
  if ("innerTransaction" in parsedTx && parsedTx.innerTransaction) {
    return parsedTx.innerTransaction;
  }
  return parsedTx as Transaction;
}

/**
 * Decode and normalize one extendFootprintTtl simulation bundle + transaction
 * envelope without fabricating missing resource metrics.
 */
export function normalizeTtlSimulationBundle(
  rawBundleText: string,
  networkPassphrase: string,
  side: "baseline" | "candidate",
): NormalizedSimulationMetrics {
  if (containsSecretSeed(rawBundleText)) {
    throw new TtlComparatorError("invalid_input", "Secret seeds are prohibited.");
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawBundleText);
  } catch {
    throw new TtlComparatorError("malformed_data", "Simulation bundle is invalid JSON.");
  }

  if (typeof parsedJson !== "object" || parsedJson === null) {
    throw new TtlComparatorError("malformed_data", "Bundle must be a JSON object.");
  }

  const obj = parsedJson as {
    envelopeXdr?: unknown;
    simulation?: {
      minResourceFee?: unknown;
      cost?: { cpuInsns?: unknown; memBytes?: unknown };
      transactionData?: unknown;
      error?: unknown;
    };
  };

  if (typeof obj.envelopeXdr !== "string" || !obj.envelopeXdr.trim()) {
    throw new TtlComparatorError("malformed_data", "Missing envelopeXdr base64.");
  }

  let innerTx: Transaction;
  try {
    const parsed = TransactionBuilder.fromXDR(
      obj.envelopeXdr.replace(/\s+/g, ""),
      networkPassphrase,
    );
    innerTx = unwrapInnerTransaction(parsed);
  } catch {
    throw new TtlComparatorError(
      "malformed_data",
      `Could not decode ${side} transaction envelope XDR.`,
    );
  }

  const extendOp = innerTx.operations.find(
    (op) => op.type === "extendFootprintTtl",
  );
  if (!extendOp || extendOp.type !== "extendFootprintTtl") {
    throw new TtlComparatorError(
      "unsupported_variant",
      `${side} transaction does not contain an extendFootprintTtl operation.`,
    );
  }

  const sim = obj.simulation ?? {};
  const simulationError =
    typeof sim.error === "string" && sim.error.trim()
      ? sim.error.trim()
      : null;
  const simulationFailed = Boolean(simulationError);

  let sorobanData: xdr.SorobanTransactionData | null = null;
  if (typeof sim.transactionData === "string" && sim.transactionData.trim()) {
    try {
      sorobanData = xdr.SorobanTransactionData.fromXDR(
        sim.transactionData.replace(/\s+/g, ""),
        "base64",
      );
    } catch {
      throw new TtlComparatorError(
        "malformed_data",
        `Invalid simulation.transactionData XDR on ${side}.`,
      );
    }
  } else {
    const txExt = innerTx.toEnvelope().v1().tx().ext();
    if (txExt.switch() === 1) {
      sorobanData = txExt.sorobanData();
    }
  }

  const footprintKeys = sorobanData
    ? extractFootprintFromResources(sorobanData.resources())
    : [];

  const minResourceFeeStroops =
    asBigIntString(sim.minResourceFee) ??
    (sorobanData ? sorobanData.resourceFee().toString() : null);

  const cpuInsns =
    asBigIntString(sim.cost?.cpuInsns) ??
    (sorobanData ? sorobanData.resources().instructions().toString() : null);

  const memBytes = asBigIntString(sim.cost?.memBytes);
  const readBytes = sorobanData
    ? sorobanData.resources().readBytes().toString()
    : null;
  const writeBytes = sorobanData
    ? sorobanData.resources().writeBytes().toString()
    : null;

  return {
    side,
    extendToLedgers: extendOp.extendTo,
    simulationFailed,
    simulationError,
    minResourceFeeStroops,
    cpuInsns,
    memBytes,
    readBytes,
    writeBytes,
    footprintKeys,
  };
}

export function diffFootprintKeys(
  baselineKeys: readonly CanonicalFootprintKey[],
  candidateKeys: readonly CanonicalFootprintKey[],
): FootprintDiffSummary {
  const byBase = new Map<string, CanonicalFootprintKey>();
  for (const key of baselineKeys) {
    byBase.set(key.canonicalKeyBase64, key);
  }

  const byCand = new Map<string, CanonicalFootprintKey>();
  for (const key of candidateKeys) {
    byCand.set(key.canonicalKeyBase64, key);
  }

  const sharedKeys: CanonicalFootprintKey[] = [];
  const missingKeys: CanonicalFootprintKey[] = [];
  const addedKeys: CanonicalFootprintKey[] = [];

  for (const [b64, item] of byBase.entries()) {
    if (byCand.has(b64)) {
      sharedKeys.push(item);
    } else {
      missingKeys.push(item);
    }
  }

  for (const [b64, item] of byCand.entries()) {
    if (!byBase.has(b64)) {
      addedKeys.push(item);
    }
  }

  return { sharedKeys, addedKeys, missingKeys };
}
