import { Asset, StrKey, xdr } from "@stellar/stellar-sdk";
import { MAX_ENTRIES_PER_SNAPSHOT, containsSecretSeed } from "@/features/sponsorship-transfer-impact-auditor/schema";
import { SponsorshipDecodeError } from "@/features/sponsorship-transfer-impact-auditor/lib/sponsorshipTransferImpactAuditor.errors";
import type {
  AccountCounterSummary,
  CanonicalSponsorshipRecord,
  DecodedSnapshotBundle,
  EvidenceGap,
  SponsorshipChangeRow,
} from "@/features/sponsorship-transfer-impact-auditor/types";

const BASE64_PATTERN = /^[A-Za-z0-9+/]+={0,2}$/;

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function encodeAccountId(accountId: xdr.PublicKey): string {
  return StrKey.encodeEd25519PublicKey(accountId.ed25519());
}

function encodeOptionalSponsor(
  sponsoringId: xdr.PublicKey | undefined | null,
): string | null {
  if (!sponsoringId) return null;
  return encodeAccountId(sponsoringId);
}

function describeAsset(asset: xdr.Asset | xdr.TrustLineAsset): string {
  if (asset instanceof xdr.TrustLineAsset && asset.switch().value === 3) {
    return `pool:${bytesToHex(Uint8Array.from(asset.liquidityPoolId()))}`;
  }
  return Asset.fromOperation(asset as xdr.Asset).toString();
}

function encodeSignerKey(signerKey: xdr.SignerKey): string {
  const sw = signerKey.switch().name;
  if (sw === "signerKeyTypeEd25519") {
    return `ed25519:${StrKey.encodeEd25519PublicKey(signerKey.ed25519())}`;
  }
  if (sw === "signerKeyTypePreAuthTx") {
    return `preAuthTx:${StrKey.encodePreAuthTx(signerKey.preAuthTx())}`;
  }
  if (sw === "signerKeyTypeHashX") {
    return `hashX:${StrKey.encodeSha256Hash(signerKey.hashX())}`;
  }
  if (sw === "signerKeyTypeEd25519SignedPayload") {
    const payload = signerKey.ed25519SignedPayload();
    return `signedPayload:${StrKey.encodeEd25519PublicKey(payload.ed25519())}:${bytesToHex(payload.payload())}`;
  }
  return sw;
}

interface ParsedRawEntry {
  xdrBase64: string;
  explicitSponsorAccount?: string | null;
}

function normalizeSnapshotInput(rawSnapshot: string): {
  ledgerSeq: string | null;
  entries: ParsedRawEntry[];
} {
  const trimmed = rawSnapshot.trim();
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    let json: unknown;
    try {
      json = JSON.parse(trimmed);
    } catch {
      throw new SponsorshipDecodeError("malformed_data", "Snapshot JSON is malformed.");
    }

    const rawEntries = Array.isArray(json)
      ? json
      : typeof json === "object" && json !== null && Array.isArray((json as { entries?: unknown }).entries)
        ? (json as { entries: unknown[] }).entries
        : null;

    if (!rawEntries) {
      throw new SponsorshipDecodeError("malformed_data", "Snapshot JSON must include an entries array.");
    }
    if (rawEntries.length > MAX_ENTRIES_PER_SNAPSHOT) {
      throw new SponsorshipDecodeError("too_large", "Snapshot exceeds entry limit.");
    }

    const ledgerSeq =
      !Array.isArray(json) &&
      typeof json === "object" &&
      json !== null &&
      (typeof (json as { ledgerSeq?: unknown }).ledgerSeq === "string" ||
        typeof (json as { ledgerSeq?: unknown }).ledgerSeq === "number")
        ? String((json as { ledgerSeq: string | number }).ledgerSeq).trim()
        : null;

    const entries: ParsedRawEntry[] = rawEntries.map((item) => {
      if (typeof item === "string") {
        return { xdrBase64: item.replace(/\s+/g, "") };
      }
      if (typeof item === "object" && item !== null) {
        const obj = item as { xdr?: unknown; ledgerEntryXdr?: unknown; sponsoringId?: unknown };
        const xdrStr =
          typeof obj.ledgerEntryXdr === "string"
            ? obj.ledgerEntryXdr
            : typeof obj.xdr === "string"
              ? obj.xdr
              : null;
        if (!xdrStr) {
          throw new SponsorshipDecodeError("malformed_data", "Entry object must include xdr.");
        }
        const sponsor =
          typeof obj.sponsoringId === "string" && obj.sponsoringId.trim()
            ? obj.sponsoringId.trim()
            : null;
        if (sponsor && !StrKey.isValidEd25519PublicKey(sponsor)) {
          throw new SponsorshipDecodeError("invalid_input", "Invalid sponsoringId public key.");
        }
        return {
          xdrBase64: xdrStr.replace(/\s+/g, ""),
          explicitSponsorAccount: sponsor,
        };
      }
      throw new SponsorshipDecodeError("malformed_data", "Unsupported entry item in snapshot JSON.");
    });

    return { ledgerSeq: ledgerSeq || null, entries };
  }

  const lines = trimmed
    .split(/[\r\n]+/)
    .map((l) => l.replace(/\s+/g, ""))
    .filter((l) => l.length > 0);

  if (lines.length === 0) {
    throw new SponsorshipDecodeError("empty_input", "Snapshot contains no entries.");
  }
  if (lines.length > MAX_ENTRIES_PER_SNAPSHOT) {
    throw new SponsorshipDecodeError("too_large", "Snapshot exceeds entry limit.");
  }

  return {
    ledgerSeq: null,
    entries: lines.map((line) => ({ xdrBase64: line })),
  };
}

function decodeSingleEntry(rawEntry: ParsedRawEntry): {
  ledgerEntry: xdr.LedgerEntry | null;
  data: xdr.LedgerEntryData;
  entrySponsor: string | null;
  dataOnlyMissingExt: boolean;
} {
  const b64 = rawEntry.xdrBase64;
  if (containsSecretSeed(b64)) {
    throw new SponsorshipDecodeError("invalid_input", "Secret seeds are prohibited.");
  }
  if (!b64 || b64.length % 4 !== 0 || !BASE64_PATTERN.test(b64)) {
    throw new SponsorshipDecodeError("malformed_data", "Entry XDR is not valid base64.");
  }

  try {
    const ledgerEntry = xdr.LedgerEntry.fromXDR(b64, "base64");
    const ext = ledgerEntry.ext();
    const xdrSponsor =
      ext.switch() === 1 ? encodeOptionalSponsor(ext.v1().sponsoringId()) : null;
    return {
      ledgerEntry,
      data: ledgerEntry.data(),
      entrySponsor: rawEntry.explicitSponsorAccount ?? xdrSponsor,
      dataOnlyMissingExt: false,
    };
  } catch {
    try {
      const data = xdr.LedgerEntryData.fromXDR(b64, "base64");
      return {
        ledgerEntry: null,
        data,
        entrySponsor: rawEntry.explicitSponsorAccount ?? null,
        dataOnlyMissingExt: rawEntry.explicitSponsorAccount === undefined,
      };
    } catch {
      throw new SponsorshipDecodeError(
        "malformed_data",
        "Failed to decode LedgerEntry or LedgerEntryData XDR.",
      );
    }
  }
}

/** Decode a ledger snapshot string into canonical sponsorship records and account counters. */
export function decodeSnapshotBundle(
  rawSnapshot: string,
  snapshotLabel: "before" | "after",
): DecodedSnapshotBundle {
  const normalized = normalizeSnapshotInput(rawSnapshot);
  const records = new Map<string, CanonicalSponsorshipRecord>();
  const accountCounters = new Map<string, AccountCounterSummary>();
  const evidenceGaps: EvidenceGap[] = [];
  let inferredLedgerSeq: string | null = normalized.ledgerSeq;
  let flaggedDataOnly = false;

  if (!inferredLedgerSeq) {
    // Check if LedgerEntry lastModifiedLedgerSeq exists across decoded items later.
  }

  for (const item of normalized.entries) {
    const { ledgerEntry, data, entrySponsor, dataOnlyMissingExt } =
      decodeSingleEntry(item);
    if (dataOnlyMissingExt && !flaggedDataOnly) {
      flaggedDataOnly = true;
      evidenceGaps.push({
        code: "ledger_entry_data_only",
        subject: snapshotLabel,
        detail: `${snapshotLabel} snapshot includes bare LedgerEntryData XDR without LedgerEntryExtensionV1 sponsoringId metadata.`,
      });
    }

    if (!inferredLedgerSeq && ledgerEntry) {
      const seq = ledgerEntry.lastModifiedLedgerSeq();
      if (seq > 0) {
        inferredLedgerSeq = String(seq);
      }
    }

    const kind = data.switch().name;
    if (kind === "account") {
      const account = data.account();
      const ownerAccount = encodeAccountId(account.accountId());
      const canonicalKey = `account:${ownerAccount}`;
      records.set(canonicalKey, {
        canonicalKey,
        entryKind: "account",
        ownerAccount,
        sponsorAccount: entrySponsor,
        reserveUnits: 2,
        detailLabel: `Account ${ownerAccount}`,
      });

      const signers = account.signers();
      let extV2: xdr.AccountEntryExtensionV2 | null = null;
      if (account.ext().switch() === 1) {
        const v1Ext = account.ext().v1().ext();
        if (v1Ext.switch() === 2) {
          extV2 = v1Ext.v2();
        }
      }

      if (extV2) {
        accountCounters.set(ownerAccount, {
          accountId: ownerAccount,
          reportedNumSponsored: extV2.numSponsored(),
          reportedNumSponsoring: extV2.numSponsoring(),
        });
        const signerSponsors = extV2.signerSponsoringIDs();
        for (let i = 0; i < signers.length; i += 1) {
          const signerDesc = encodeSignerKey(signers[i].key());
          const signerKey = `signer:${ownerAccount}:${signerDesc}`;
          const signerSponsor = encodeOptionalSponsor(signerSponsors[i]);
          records.set(signerKey, {
            canonicalKey: signerKey,
            entryKind: "signer",
            ownerAccount,
            sponsorAccount: signerSponsor,
            reserveUnits: 1,
            detailLabel: `Signer ${signerDesc} on ${ownerAccount}`,
          });
        }
      } else {
        for (const s of signers) {
          const signerDesc = encodeSignerKey(s.key());
          const signerKey = `signer:${ownerAccount}:${signerDesc}`;
          records.set(signerKey, {
            canonicalKey: signerKey,
            entryKind: "signer",
            ownerAccount,
            sponsorAccount: null,
            reserveUnits: 1,
            detailLabel: `Signer ${signerDesc} on ${ownerAccount}`,
          });
        }
      }
      continue;
    }

    if (kind === "trustline") {
      const tl = data.trustLine();
      const ownerAccount = encodeAccountId(tl.accountId());
      const assetLabel = describeAsset(tl.asset());
      const canonicalKey = `trustline:${ownerAccount}:${assetLabel}`;
      records.set(canonicalKey, {
        canonicalKey,
        entryKind: "trustline",
        ownerAccount,
        sponsorAccount: entrySponsor,
        reserveUnits: 1,
        detailLabel: `Trustline ${assetLabel} (${ownerAccount})`,
      });
      continue;
    }

    if (kind === "offer") {
      const offer = data.offer();
      const ownerAccount = encodeAccountId(offer.sellerId());
      const offerId = offer.offerId().toString();
      const canonicalKey = `offer:${ownerAccount}:${offerId}`;
      records.set(canonicalKey, {
        canonicalKey,
        entryKind: "offer",
        ownerAccount,
        sponsorAccount: entrySponsor,
        reserveUnits: 1,
        detailLabel: `Offer #${offerId} (${describeAsset(offer.selling())} -> ${describeAsset(offer.buying())})`,
      });
      continue;
    }

    if (kind === "data") {
      const dataEntry = data.data();
      const ownerAccount = encodeAccountId(dataEntry.accountId());
      const dataName = Buffer.from(dataEntry.dataName()).toString("utf8");
      const canonicalKey = `data:${ownerAccount}:${dataName}`;
      records.set(canonicalKey, {
        canonicalKey,
        entryKind: "data",
        ownerAccount,
        sponsorAccount: entrySponsor,
        reserveUnits: 1,
        detailLabel: `Data "${dataName}" (${ownerAccount})`,
      });
      continue;
    }

    if (kind === "claimableBalance") {
      const cb = data.claimableBalance();
      const idHex = bytesToHex(cb.balanceId().v0());
      const canonicalKey = `claimableBalance:${idHex}`;
      const units = Math.max(1, cb.claimants().length);
      const firstClaimant = cb.claimants()[0]?.v0().destination();
      const ownerAccount = firstClaimant ? encodeAccountId(firstClaimant) : idHex;
      records.set(canonicalKey, {
        canonicalKey,
        entryKind: "claimableBalance",
        ownerAccount,
        sponsorAccount: entrySponsor,
        reserveUnits: units,
        detailLabel: `Claimable balance ${idHex.slice(0, 12)}... (${units} claimant units)`,
      });
      continue;
    }

    if (kind === "liquidityPool") {
      const lp = data.liquidityPool();
      const idHex = bytesToHex(Uint8Array.from(lp.liquidityPoolId()));
      const canonicalKey = `liquidityPool:${idHex}`;
      records.set(canonicalKey, {
        canonicalKey,
        entryKind: "liquidityPool",
        ownerAccount: idHex,
        sponsorAccount: entrySponsor,
        reserveUnits: 2,
        detailLabel: `Liquidity pool ${idHex.slice(0, 12)}...`,
      });
      continue;
    }

    throw new SponsorshipDecodeError(
      "unsupported_variant",
      `Unsupported ledger entry variant: ${kind}`,
    );
  }

  if (!inferredLedgerSeq) {
    evidenceGaps.push({
      code: "ledger_sequence_missing",
      subject: snapshotLabel,
      detail: `${snapshotLabel} snapshot does not declare a ledger sequence number.`,
    });
  }

  // Verify account counter consistency against decoded entry sponsorships in this snapshot.
  for (const [accountId, counters] of accountCounters.entries()) {
    let observedSponsored = 0;
    let observedSponsoring = 0;
    for (const rec of records.values()) {
      if (rec.sponsorAccount !== null && rec.ownerAccount === accountId) {
        observedSponsored += rec.reserveUnits;
      }
      if (rec.sponsorAccount === accountId) {
        observedSponsoring += rec.reserveUnits;
      }
    }
    if (
      counters.reportedNumSponsored !== null &&
      observedSponsored !== counters.reportedNumSponsored
    ) {
      evidenceGaps.push({
        code: "counter_mismatch",
        subject: accountId,
        detail: `${snapshotLabel} AccountEntryExtensionV2 reports numSponsored=${counters.reportedNumSponsored}, while decoded entries show ${observedSponsored} sponsored unit(s).`,
      });
    }
    if (
      counters.reportedNumSponsoring !== null &&
      observedSponsoring !== counters.reportedNumSponsoring
    ) {
      evidenceGaps.push({
        code: "counter_mismatch",
        subject: accountId,
        detail: `${snapshotLabel} AccountEntryExtensionV2 reports numSponsoring=${counters.reportedNumSponsoring}, while decoded entries show ${observedSponsoring} sponsoring unit(s).`,
      });
    }
  }

  return {
    ledgerSeq: inferredLedgerSeq,
    records,
    accountCounters,
    evidenceGaps,
  };
}

/** Diff sponsorship assignments between before and after snapshots while flagging incomplete pairs. */
export function diffSponsorshipSnapshots(
  before: DecodedSnapshotBundle,
  after: DecodedSnapshotBundle,
): {
  changes: SponsorshipChangeRow[];
  pairGaps: EvidenceGap[];
} {
  const allKeys = Array.from(
    new Set([...before.records.keys(), ...after.records.keys()]),
  ).sort();

  const changes: SponsorshipChangeRow[] = [];
  const pairGaps: EvidenceGap[] = [];

  for (const canonicalKey of allKeys) {
    const prev = before.records.get(canonicalKey) ?? null;
    const next = after.records.get(canonicalKey) ?? null;

    if (prev && !next) {
      // Entry present only in before snapshot: could be removed or incomplete pair.
      if (prev.sponsorAccount !== null) {
        changes.push({
          canonicalKey,
          entryKind: prev.entryKind,
          ownerAccount: prev.ownerAccount,
          changeKind: "removed",
          beforeSponsor: prev.sponsorAccount,
          afterSponsor: null,
          beforeUnits: prev.reserveUnits,
          afterUnits: 0,
          detailLabel: prev.detailLabel,
          entryRemoved: true,
        });
      } else {
        changes.push({
          canonicalKey,
          entryKind: prev.entryKind,
          ownerAccount: prev.ownerAccount,
          changeKind: "unchanged",
          beforeSponsor: null,
          afterSponsor: null,
          beforeUnits: prev.reserveUnits,
          afterUnits: 0,
          detailLabel: prev.detailLabel,
          entryRemoved: true,
        });
      }
      pairGaps.push({
        code: "missing_snapshot_entry",
        subject: canonicalKey,
        detail: `Entry ${canonicalKey} appears in before snapshot only (either removed on ledger or omitted from after snapshot).`,
      });
      continue;
    }

    if (!prev && next) {
      if (next.sponsorAccount !== null) {
        changes.push({
          canonicalKey,
          entryKind: next.entryKind,
          ownerAccount: next.ownerAccount,
          changeKind: "created",
          beforeSponsor: null,
          afterSponsor: next.sponsorAccount,
          beforeUnits: 0,
          afterUnits: next.reserveUnits,
          detailLabel: next.detailLabel,
          entryRemoved: false,
        });
      } else {
        changes.push({
          canonicalKey,
          entryKind: next.entryKind,
          ownerAccount: next.ownerAccount,
          changeKind: "unchanged",
          beforeSponsor: null,
          afterSponsor: null,
          beforeUnits: 0,
          afterUnits: next.reserveUnits,
          detailLabel: next.detailLabel,
          entryRemoved: false,
        });
      }
      continue;
    }

    if (prev && next) {
      let changeKind: SponsorshipChangeRow["changeKind"] = "unchanged";
      if (prev.sponsorAccount === null && next.sponsorAccount !== null) {
        changeKind = "created";
      } else if (prev.sponsorAccount !== null && next.sponsorAccount === null) {
        changeKind = "removed";
      } else if (
        prev.sponsorAccount !== null &&
        next.sponsorAccount !== null &&
        prev.sponsorAccount !== next.sponsorAccount
      ) {
        changeKind = "reassigned";
      }

      changes.push({
        canonicalKey,
        entryKind: next.entryKind,
        ownerAccount: next.ownerAccount,
        changeKind,
        beforeSponsor: prev.sponsorAccount,
        afterSponsor: next.sponsorAccount,
        beforeUnits: prev.reserveUnits,
        afterUnits: next.reserveUnits,
        detailLabel: next.detailLabel,
        entryRemoved: false,
      });
    }
  }

  return { changes, pairGaps };
}
