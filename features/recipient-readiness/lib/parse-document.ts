import { err, ok, type Result } from "@/core/result/result";
import {
  isPublicAccount,
  startsWithSecretPrefix
} from "@/features/recipient-readiness/lib/addresses";
import { toStroops, validateAmountString } from "@/features/recipient-readiness/lib/amounts";
import {
  MAX_PAYMENTS,
  MAX_SNAPSHOTS,
  MAX_TRUSTLINES_PER_SNAPSHOT
} from "@/features/recipient-readiness/lib/limits";
import type {
  AccountSnapshot,
  IssuedAsset,
  PaymentInput,
  ReadinessDocument,
  RecipientReadinessErrorCode,
  TrustlineSnapshot,
  ValidationIssue
} from "@/features/recipient-readiness/types";

const ASSET_CODE_SHAPE = /^[A-Za-z0-9]{1,12}$/;

function issue(
  code: RecipientReadinessErrorCode,
  field: string,
  extra: Partial<ValidationIssue> = {}
): ValidationIssue {
  return { code, field, ...extra };
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function readString(record: Record<string, unknown>, ...keys: string[]): unknown {
  for (const key of keys) {
    if (key in record) return record[key];
  }
  return undefined;
}

function parseAsset(value: unknown, issues: ValidationIssue[]): IssuedAsset | null {
  const record = asRecord(value);
  if (!record) {
    issues.push(issue(value === undefined ? "missing_field" : "invalid_document", "asset"));
    return null;
  }

  const codeRaw = readString(record, "code", "asset_code");
  const issuerRaw = readString(record, "issuer", "asset_issuer");

  if (typeof codeRaw !== "string" || !codeRaw.trim()) {
    issues.push(issue("missing_field", "asset.code"));
  } else {
    const code = codeRaw.trim();
    if (code === "XLM" || code === "native") {
      issues.push(issue("native_asset_unsupported", "asset.code"));
    } else if (!ASSET_CODE_SHAPE.test(code)) {
      issues.push(issue("invalid_asset_code", "asset.code"));
    }
  }

  if (typeof issuerRaw !== "string" || !issuerRaw.trim()) {
    issues.push(issue("missing_field", "asset.issuer"));
  } else if (startsWithSecretPrefix(issuerRaw)) {
    issues.push(issue("secret_key", "asset.issuer"));
  } else if (!isPublicAccount(issuerRaw.trim())) {
    issues.push(issue("invalid_issuer", "asset.issuer"));
  }

  if (issues.some((item) => item.field.startsWith("asset"))) return null;

  return { code: (codeRaw as string).trim(), issuer: (issuerRaw as string).trim() };
}

function parsePayments(value: unknown, issues: ValidationIssue[]): PaymentInput[] {
  if (value === undefined) {
    issues.push(issue("missing_field", "payments"));
    return [];
  }
  if (!Array.isArray(value)) {
    issues.push(issue("invalid_payments", "payments"));
    return [];
  }
  if (value.length > MAX_PAYMENTS) {
    issues.push(issue("too_many_rows", "payments"));
    return [];
  }

  const payments: PaymentInput[] = [];

  value.forEach((entry, index) => {
    const row = index + 1;
    const field = `payments[${index}]`;
    const record = asRecord(entry);
    if (!record) {
      issues.push(issue("invalid_payment", field, { row }));
      return;
    }

    const destinationRaw = readString(record, "destination", "to");
    const amountRaw = readString(record, "amount");
    let destination = "";

    if (typeof destinationRaw !== "string" || !destinationRaw.trim()) {
      issues.push(issue("missing_field", `${field}.destination`, { row }));
    } else if (startsWithSecretPrefix(destinationRaw)) {
      issues.push(issue("secret_key", `${field}.destination`, { row }));
    } else if (!isPublicAccount(destinationRaw.trim())) {
      issues.push(issue("invalid_destination", `${field}.destination`, { row }));
    } else {
      destination = destinationRaw.trim();
    }

    const amountIssue = validateAmountString(amountRaw, { allowZero: false });
    if (amountIssue === "missing_amount") {
      issues.push(issue("missing_field", `${field}.amount`, { row }));
    } else if (amountIssue) {
      issues.push(issue("invalid_amount", `${field}.amount`, { row }));
    }

    if (destination && amountIssue === null && typeof amountRaw === "string") {
      payments.push({
        row,
        destination,
        amount: amountRaw,
        amountStroops: toStroops(amountRaw)
      });
    }
  });

  return payments;
}

function parseTrustline(
  value: unknown,
  snapshotIndex: number,
  trustlineIndex: number,
  issues: ValidationIssue[]
): TrustlineSnapshot | null {
  const field = `snapshots[${snapshotIndex}].balances[${trustlineIndex}]`;
  const record = asRecord(value);
  if (!record) {
    issues.push(issue("invalid_trustline", field, { snapshotIndex: snapshotIndex + 1, trustlineIndex: trustlineIndex + 1 }));
    return null;
  }

  const assetType = readString(record, "asset_type", "assetType");
  if (assetType === "native" || assetType === "liquidity_pool_shares") {
    return null;
  }

  const codeRaw = readString(record, "asset_code", "assetCode", "code");
  const issuerRaw = readString(record, "asset_issuer", "assetIssuer", "issuer");
  const balanceRaw = readString(record, "balance");
  const limitRaw = readString(record, "limit");
  const buyingRaw = readString(record, "buying_liabilities", "buyingLiabilities");
  const sellingRaw = readString(record, "selling_liabilities", "sellingLiabilities");
  const authorizedRaw = readString(record, "is_authorized", "isAuthorized");
  const maintainRaw = readString(
    record,
    "is_authorized_to_maintain_liabilities",
    "isAuthorizedToMaintainLiabilities"
  );

  const location = { snapshotIndex: snapshotIndex + 1, trustlineIndex: trustlineIndex + 1 };
  let okRow = true;

  if (typeof codeRaw !== "string" || !ASSET_CODE_SHAPE.test(codeRaw.trim())) {
    issues.push(issue("invalid_trustline", `${field}.asset_code`, location));
    okRow = false;
  }
  if (typeof issuerRaw !== "string") {
    issues.push(issue("invalid_trustline", `${field}.asset_issuer`, location));
    okRow = false;
  } else if (startsWithSecretPrefix(issuerRaw)) {
    issues.push(issue("secret_key", `${field}.asset_issuer`, location));
    okRow = false;
  } else if (!isPublicAccount(issuerRaw.trim())) {
    issues.push(issue("invalid_trustline", `${field}.asset_issuer`, location));
    okRow = false;
  }

  for (const [raw, name, allowZero] of [
    [balanceRaw, "balance", true],
    [limitRaw, "limit", true],
    [buyingRaw, "buying_liabilities", true],
    [sellingRaw, "selling_liabilities", true]
  ] as const) {
    const amountIssue = validateAmountString(raw, { allowZero });
    if (amountIssue) {
      issues.push(issue("invalid_trustline_amount", `${field}.${name}`, location));
      okRow = false;
    }
  }

  if (typeof authorizedRaw !== "boolean") {
    issues.push(issue("invalid_authorization", `${field}.is_authorized`, location));
    okRow = false;
  }
  if (maintainRaw !== undefined && typeof maintainRaw !== "boolean") {
    issues.push(
      issue("invalid_authorization", `${field}.is_authorized_to_maintain_liabilities`, location)
    );
    okRow = false;
  }

  if (!okRow) return null;

  return {
    assetCode: (codeRaw as string).trim(),
    assetIssuer: (issuerRaw as string).trim(),
    balance: balanceRaw as string,
    limit: limitRaw as string,
    buyingLiabilities: buyingRaw as string,
    sellingLiabilities: sellingRaw as string,
    isAuthorized: authorizedRaw as boolean,
    isAuthorizedToMaintainLiabilities: maintainRaw === undefined ? false : (maintainRaw as boolean),
    balanceStroops: toStroops(balanceRaw as string),
    limitStroops: toStroops(limitRaw as string),
    buyingLiabilitiesStroops: toStroops(buyingRaw as string)
  };
}

function parseSnapshots(value: unknown, issues: ValidationIssue[]): AccountSnapshot[] {
  if (value === undefined) {
    issues.push(issue("missing_field", "snapshots"));
    return [];
  }
  if (!Array.isArray(value)) {
    issues.push(issue("invalid_snapshots", "snapshots"));
    return [];
  }
  if (value.length > MAX_SNAPSHOTS) {
    issues.push(issue("too_many_snapshots", "snapshots"));
    return [];
  }

  const snapshots: AccountSnapshot[] = [];
  const seen = new Map<string, number>();

  value.forEach((entry, index) => {
    const field = `snapshots[${index}]`;
    const record = asRecord(entry);
    if (!record) {
      issues.push(issue("invalid_snapshot", field, { snapshotIndex: index + 1 }));
      return;
    }

    const accountRaw = readString(record, "accountId", "account_id", "id");
    if (typeof accountRaw !== "string" || !accountRaw.trim()) {
      issues.push(issue("missing_field", `${field}.accountId`, { snapshotIndex: index + 1 }));
      return;
    }
    if (startsWithSecretPrefix(accountRaw)) {
      issues.push(issue("secret_key", `${field}.accountId`, { snapshotIndex: index + 1 }));
      return;
    }
    if (!isPublicAccount(accountRaw.trim())) {
      issues.push(issue("invalid_snapshot_account", `${field}.accountId`, { snapshotIndex: index + 1 }));
      return;
    }

    const accountId = accountRaw.trim();
    const previous = seen.get(accountId);
    if (previous !== undefined) {
      issues.push(issue("duplicate_snapshot", `${field}.accountId`, { snapshotIndex: index + 1 }));
      return;
    }
    seen.set(accountId, index);

    const balancesRaw = readString(record, "balances", "trustlines");
    if (balancesRaw === undefined) {
      snapshots.push({ accountId, trustlines: [] });
      return;
    }
    if (!Array.isArray(balancesRaw)) {
      issues.push(issue("invalid_snapshot", `${field}.balances`, { snapshotIndex: index + 1 }));
      return;
    }
    if (balancesRaw.length > MAX_TRUSTLINES_PER_SNAPSHOT) {
      issues.push(issue("invalid_snapshot", `${field}.balances`, { snapshotIndex: index + 1 }));
      return;
    }

    const trustlines: TrustlineSnapshot[] = [];
    balancesRaw.forEach((balance, trustlineIndex) => {
      const parsed = parseTrustline(balance, index, trustlineIndex, issues);
      if (parsed) trustlines.push(parsed);
    });

    snapshots.push({ accountId, trustlines });
  });

  return snapshots;
}

/** Parses JSON text into a validated readiness document, collecting field issues. */
export function parseDocument(
  text: string
): Result<ReadinessDocument, RecipientReadinessErrorCode, ValidationIssue[]> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return err("invalid_json", [{ code: "invalid_json", field: "document" }]);
  }

  const record = asRecord(parsed);
  if (!record) {
    return err("invalid_document", [{ code: "invalid_document", field: "document" }]);
  }

  const issues: ValidationIssue[] = [];
  const asset = parseAsset(record.asset, issues);
  const payments = parsePayments(record.payments, issues);
  const snapshots = parseSnapshots(record.snapshots, issues);

  if (issues.length) {
    return err(issues[0].code, issues);
  }

  return ok({
    asset: asset as IssuedAsset,
    payments,
    snapshots
  });
}
