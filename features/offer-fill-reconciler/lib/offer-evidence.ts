import { OfferEvidenceError } from "@/features/offer-fill-reconciler/lib/offerFillReconciler.errors";
import {
  MAX_EVIDENCE_RECORDS,
  canonicalizeAssetIdentifier,
  containsSecretSeed,
} from "@/features/offer-fill-reconciler/schema";
import type {
  CanonicalAssetKey,
  ContradictionNote,
  DeduplicatedOfferEvidence,
  OfferEvidenceKind,
  RawOfferRecord,
  ValidatedOfferReconcileInput,
} from "@/features/offer-fill-reconciler/types";

function parseHorizonAsset(
  prefix: string,
  obj: Record<string, unknown>,
): CanonicalAssetKey | undefined {
  const direct = obj[`${prefix}_asset`];
  if (typeof direct === "string") {
    return canonicalizeAssetIdentifier(direct) ?? direct.trim();
  }
  const typeRaw = obj[`${prefix}_asset_type`];
  if (typeRaw === "native") return "native";
  const code = obj[`${prefix}_asset_code`];
  const issuer = obj[`${prefix}_asset_issuer`];
  if (typeof code === "string" && typeof issuer === "string") {
    return canonicalizeAssetIdentifier(`${code}:${issuer}`) ?? `${code}:${issuer}`;
  }
  return undefined;
}

function asStringId(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (typeof value === "number" && Number.isInteger(value)) return String(value);
  return null;
}

function normalizeOfferRecord(
  raw: Record<string, unknown>,
  sourceHint: "operation" | "effect" | "trade",
  fallbackOrder: number,
): RawOfferRecord | null {
  const id =
    asStringId(raw.id) ??
    asStringId(raw.paging_token) ??
    `${sourceHint}-${fallbackOrder}`;

  const orderVal =
    typeof raw.operationOrder === "number"
      ? raw.operationOrder
      : typeof raw.application_order === "number"
        ? raw.application_order
        : fallbackOrder;

  const offerId =
    asStringId(raw.offer_id) ??
    asStringId(raw.offerId) ??
    asStringId(raw.base_offer_id) ??
    asStringId(raw.counter_offer_id);
  if (!offerId) return null;

  let kind: OfferEvidenceKind | null = null;
  if (sourceHint === "trade") {
    kind = "trade_fill";
  } else if (sourceHint === "effect") {
    const t = String(raw.type ?? raw.kind ?? "");
    if (t === "offer_created") kind = "offer_created";
    else if (t === "offer_updated") kind = "offer_updated";
    else if (t === "offer_removed") kind = "offer_removed";
    else if (t === "trade") kind = "trade_fill";
    else {
      throw new OfferEvidenceError(
        "unsupported_variant",
        `Unsupported Horizon effect type: ${t}`,
      );
    }
  } else {
    const t = String(raw.type ?? raw.kind ?? "manage_sell_offer");
    if (
      t.includes("manage_sell_offer") ||
      t.includes("manage_buy_offer") ||
      t === "manage_offer_op" ||
      t === "create_passive_sell_offer"
    ) {
      kind = "manage_offer_op";
    } else {
      throw new OfferEvidenceError(
        "unsupported_variant",
        `Unsupported Horizon operation type: ${t}`,
      );
    }
  }

  return {
    id,
    source: sourceHint,
    kind,
    offerId,
    accountId: asStringId(raw.account) ?? asStringId(raw.accountId) ?? undefined,
    ledgerSeq:
      asStringId(raw.ledger_seq) ??
      asStringId(raw.ledgerSeq) ??
      asStringId(raw.ledger) ??
      undefined,
    operationOrder: orderVal,
    createdAt: typeof raw.created_at === "string" ? raw.created_at : undefined,
    sellingAsset:
      parseHorizonAsset("selling", raw) ??
      parseHorizonAsset("base", raw) ??
      parseHorizonAsset("sold", raw),
    buyingAsset:
      parseHorizonAsset("buying", raw) ??
      parseHorizonAsset("counter", raw) ??
      parseHorizonAsset("bought", raw),
    soldAmount:
      asStringId(raw.sold_amount) ??
      asStringId(raw.soldAmount) ??
      asStringId(raw.base_amount) ??
      undefined,
    boughtAmount:
      asStringId(raw.bought_amount) ??
      asStringId(raw.boughtAmount) ??
      asStringId(raw.counter_amount) ??
      undefined,
    offerAmount:
      asStringId(raw.amount) ?? asStringId(raw.offerAmount) ?? undefined,
    price: asStringId(raw.price) ?? undefined,
  };
}

function stableSignature(rec: RawOfferRecord): string {
  return JSON.stringify([
    rec.kind,
    rec.offerId,
    rec.sellingAsset ?? "",
    rec.buyingAsset ?? "",
    rec.soldAmount ?? "",
    rec.boughtAmount ?? "",
    rec.offerAmount ?? "",
  ]);
}

/**
 * Parse Horizon operations/effects/trades JSON bundle, filter to matching offerId,
 * preserve operation order, deduplicate by stable IDs, and isolate asset/payload contradictions.
 */
export function collectAndDeduplicateOfferEvidence(
  input: ValidatedOfferReconcileInput,
): DeduplicatedOfferEvidence {
  if (containsSecretSeed(input.evidenceJson)) {
    throw new OfferEvidenceError("invalid_input", "Secret seeds are prohibited.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(input.evidenceJson);
  } catch {
    throw new OfferEvidenceError("malformed_data", "Invalid JSON bundle.");
  }

  const normalized: RawOfferRecord[] = [];
  let seqCounter = 1;

  const ingestList = (
    list: unknown,
    sourceHint: "operation" | "effect" | "trade",
  ) => {
    if (!Array.isArray(list)) return;
    for (const item of list) {
      if (typeof item !== "object" || item === null) {
        throw new OfferEvidenceError(
          "malformed_data",
          "Each record must be a JSON object.",
        );
      }
      const record = normalizeOfferRecord(
        item as Record<string, unknown>,
        sourceHint,
        seqCounter++,
      );
      if (record) normalized.push(record);
    }
  };

  if (Array.isArray(parsed)) {
    ingestList(parsed, "effect");
  } else if (typeof parsed === "object" && parsed !== null) {
    const obj = parsed as {
      operations?: unknown;
      effects?: unknown;
      trades?: unknown;
    };
    if (
      !Array.isArray(obj.operations) &&
      !Array.isArray(obj.effects) &&
      !Array.isArray(obj.trades)
    ) {
      throw new OfferEvidenceError(
        "malformed_data",
        "Expected operations, effects, or trades arrays.",
      );
    }
    ingestList(obj.operations, "operation");
    ingestList(obj.effects, "effect");
    ingestList(obj.trades, "trade");
  } else {
    throw new OfferEvidenceError("malformed_data", "Unsupported JSON root.");
  }

  if (normalized.length > MAX_EVIDENCE_RECORDS) {
    throw new OfferEvidenceError("too_large", "Record count exceeds limit.");
  }

  const seenByKey = new Map<string, RawOfferRecord>();
  const duplicateIdsDropped: string[] = [];
  const contradictions: ContradictionNote[] = [];

  for (const record of normalized) {
    if (record.offerId !== input.offerId) {
      continue;
    }

    const assetMismatch =
      (record.sellingAsset && record.sellingAsset !== input.sellingAsset) ||
      (record.buyingAsset && record.buyingAsset !== input.buyingAsset);
    if (assetMismatch) {
      contradictions.push({
        recordId: record.id,
        reason: `Record asset pair (${record.sellingAsset ?? "?"} -> ${record.buyingAsset ?? "?"}) contradicts declared offer pair (${input.sellingAsset} -> ${input.buyingAsset}).`,
      });
      continue;
    }

    const dedupeKey = `${record.source}:${record.id}`;
    const existing = seenByKey.get(dedupeKey);
    if (existing) {
      if (stableSignature(existing) === stableSignature(record)) {
        duplicateIdsDropped.push(record.id);
      } else {
        contradictions.push({
          recordId: record.id,
          reason: `Duplicate ${record.source} ID ${record.id} carries conflicting amounts or attributes.`,
        });
      }
      continue;
    }

    seenByKey.set(dedupeKey, record);
  }

  const timeline = Array.from(seenByKey.values()).sort((a, b) => {
    if (a.operationOrder !== b.operationOrder) {
      return a.operationOrder - b.operationOrder;
    }
    return a.id.localeCompare(b.id);
  });

  return {
    offerId: input.offerId,
    sellingAsset: input.sellingAsset,
    buyingAsset: input.buyingAsset,
    timeline,
    duplicateIdsDropped,
    contradictions,
  };
}
