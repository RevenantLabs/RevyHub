import { err, isErr, ok, type Result } from "@/core/result/result";
import {
  MAX_DEPLOYMENTS,
  MAX_INSTALLATIONS,
  boundRawInput,
  parseAsset,
  parseContractId,
  parseJsonDocument,
  parseLedger,
  parseNetwork,
  parseSource,
  parseWasmHash
} from "@/features/deployment-inventory/schema";
import type {
  DeploymentRecord,
  Executable,
  IndexedInventory,
  InstallationRecord,
  InventoryErrorCode,
  InventoryErrorDetail,
  SourceRef
} from "@/features/deployment-inventory/types";

type RecordsResult<T> = Result<T, InventoryErrorCode, InventoryErrorDetail>;

function withLocation(
  result: RecordsResult<unknown>,
  collection: InventoryErrorDetail["collection"],
  index: number,
  field?: string
): RecordsResult<never> | null {
  if (!isErr(result)) return null;
  if (result.code === "secret_key_rejected") return result as RecordsResult<never>;
  return err(result.code, {
    collection,
    index,
    field: field ?? result.detail?.field,
    reason: result.detail?.reason
  });
}

function parseExecutable(value: unknown): RecordsResult<Executable> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return err("invalid_record", { collection: "deployments", field: "executable", reason: "missing_executable" });
  }
  const record = value as Record<string, unknown>;
  const variant = record.variant;
  if (variant === "wasm") {
    const hash = parseWasmHash(record.wasmHash);
    if (isErr(hash)) return hash;
    return ok({ variant: "wasm", wasmHash: hash.value });
  }
  if (variant === "stellar_asset") {
    const asset = parseAsset(record.asset);
    if (isErr(asset)) return asset;
    return ok({ variant: "stellar_asset", asset: asset.value });
  }
  if (typeof variant === "string") {
    return err("unsupported_variant", {
      collection: "deployments",
      field: "executable.variant",
      reason: "unsupported_variant"
    });
  }
  return err("invalid_record", {
    collection: "deployments",
    field: "executable.variant",
    reason: "missing_variant"
  });
}

/** Parses one deployment row. Index is 1-based for user-facing references. */
export function parseDeployment(value: unknown, index: number): RecordsResult<DeploymentRecord> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return err("invalid_record", { collection: "deployments", index, reason: "not_an_object" });
  }
  const row = value as Record<string, unknown>;

  const contractId = parseContractId(row.contractId);
  if (isErr(contractId)) {
    return withLocation(contractId, "deployments", index, "contractId") ?? contractId;
  }

  const ledger = parseLedger(row.ledger);
  if (isErr(ledger)) {
    return withLocation(ledger, "deployments", index, "ledger") ?? ledger;
  }

  const source = parseSource(row.source);
  if (isErr(source)) {
    return withLocation(source, "deployments", index, "source") ?? source;
  }

  const executable = parseExecutable(row.executable);
  if (isErr(executable)) {
    return withLocation(executable, "deployments", index, executable.detail?.field) ?? executable;
  }

  let currentWasmHash: string | null = null;
  if (row.currentWasmHash !== undefined && row.currentWasmHash !== null && row.currentWasmHash !== "") {
    if (executable.value.variant !== "wasm") {
      return err("invalid_record", {
        collection: "deployments",
        index,
        field: "currentWasmHash",
        reason: "current_hash_on_asset"
      });
    }
    const current = parseWasmHash(row.currentWasmHash);
    if (isErr(current)) {
      return withLocation(current, "deployments", index, "currentWasmHash") ?? current;
    }
    currentWasmHash = current.value;
  }

  return ok({
    index,
    contractId: contractId.value,
    ledger: ledger.value,
    source: source.value,
    executable: executable.value,
    currentWasmHash
  });
}

/** Parses one installation row. */
export function parseInstallation(value: unknown, index: number): RecordsResult<InstallationRecord> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return err("invalid_record", { collection: "installations", index, reason: "not_an_object" });
  }
  const row = value as Record<string, unknown>;

  const hash = parseWasmHash(row.wasmHash);
  if (isErr(hash)) {
    return withLocation(hash, "installations", index, "wasmHash") ?? hash;
  }

  const ledger = parseLedger(row.ledger);
  if (isErr(ledger)) {
    return withLocation(ledger, "installations", index, "ledger") ?? ledger;
  }

  const source = parseSource(row.source);
  if (isErr(source)) {
    return withLocation(source, "installations", index, "source") ?? source;
  }

  return ok({
    index,
    wasmHash: hash.value,
    ledger: ledger.value,
    source: source.value
  });
}

function sameDeployment(a: DeploymentRecord, b: DeploymentRecord): boolean {
  return (
    a.contractId === b.contractId &&
    a.ledger === b.ledger &&
    a.source === b.source &&
    a.currentWasmHash === b.currentWasmHash &&
    JSON.stringify(a.executable) === JSON.stringify(b.executable)
  );
}

function sameInstallation(a: InstallationRecord, b: InstallationRecord): boolean {
  return a.wasmHash === b.wasmHash && a.ledger === b.ledger && a.source === b.source;
}

/**
 * Indexes contract IDs, ledgers, executable variants, Wasm hashes and sources.
 *
 * Identical repeats collapse. Differing repeats are kept so the join step can
 * report them as conflicts rather than silently picking a winner.
 */
export function indexInventory(text: string): RecordsResult<IndexedInventory> {
  const bounded = boundRawInput(text);
  if (isErr(bounded)) return bounded;

  const parsed = parseJsonDocument(bounded.value);
  if (isErr(parsed)) return parsed;

  const doc = parsed.value;
  if (!doc || typeof doc !== "object" || Array.isArray(doc)) {
    return err("invalid_json", { collection: "document", reason: "expected_object" });
  }
  const record = doc as Record<string, unknown>;

  const network = parseNetwork(record.network);
  if (isErr(network)) return network;

  if (!Array.isArray(record.deployments)) {
    return err("invalid_record", { collection: "deployments", field: "deployments", reason: "expected_array" });
  }
  if (!Array.isArray(record.installations)) {
    return err("invalid_record", { collection: "installations", field: "installations", reason: "expected_array" });
  }
  if (record.deployments.length > MAX_DEPLOYMENTS || record.installations.length > MAX_INSTALLATIONS) {
    return err("too_large", { collection: "document", reason: "too_many_rows" });
  }

  const deployments: DeploymentRecord[] = [];
  let collapsedDeployments = 0;
  for (let i = 0; i < record.deployments.length; i += 1) {
    const parsedRow = parseDeployment(record.deployments[i], i + 1);
    if (isErr(parsedRow)) return parsedRow;
    if (deployments.some((existing) => sameDeployment(existing, parsedRow.value))) {
      collapsedDeployments += 1;
      continue;
    }
    deployments.push(parsedRow.value);
  }

  const installations: InstallationRecord[] = [];
  let collapsedInstallations = 0;
  for (let i = 0; i < record.installations.length; i += 1) {
    const parsedRow = parseInstallation(record.installations[i], i + 1);
    if (isErr(parsedRow)) return parsedRow;
    if (installations.some((existing) => sameInstallation(existing, parsedRow.value))) {
      collapsedInstallations += 1;
      continue;
    }
    installations.push(parsedRow.value);
  }

  return ok({
    network: network.value,
    deployments,
    installations,
    collapsedDeployments,
    collapsedInstallations
  });
}

export function deploymentSource(row: DeploymentRecord): SourceRef {
  return { collection: "deployments", index: row.index, source: row.source };
}

export function installationSource(row: InstallationRecord): SourceRef {
  return { collection: "installations", index: row.index, source: row.source };
}

/** Deployment-time Wasm hash, or null for a native/credit asset executable. */
export function deploymentWasmHash(row: DeploymentRecord): string | null {
  return row.executable.variant === "wasm" ? row.executable.wasmHash : null;
}
