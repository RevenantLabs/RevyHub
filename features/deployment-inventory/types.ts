/** Failures that stop an inventory from being produced at all. */
export type InventoryErrorCode =
  | "empty_input"
  | "too_large"
  | "secret_key_rejected"
  | "invalid_json"
  | "invalid_network"
  | "invalid_record"
  | "unsupported_variant"
  | "read_failed";

/** Where a validation failure sits, so the UI can point at a row or field. */
export interface InventoryErrorDetail {
  collection: "document" | "network" | "deployments" | "installations";
  /** 1-based index within the collection. Omitted for document-level fields. */
  index?: number;
  field?: string;
  /** Machine-readable reason; never a copy of the rejected value. */
  reason?: string;
}

export type NetworkId = "public" | "testnet";

export interface NetworkIdentity {
  id: NetworkId;
  /** Full network passphrase, preserved exactly as identified. */
  passphrase: string;
}

export type ExecutableVariant = "wasm" | "stellar_asset";

/** Native XLM or a credit asset. Issuers are kept in full. */
export interface AssetIdentity {
  kind: "native" | "credit";
  code: string;
  issuer: string | null;
}

export interface WasmExecutable {
  variant: "wasm";
  /** Lowercase hex SHA-256 of the Wasm installed at deployment time. */
  wasmHash: string;
}

export interface AssetExecutable {
  variant: "stellar_asset";
  asset: AssetIdentity;
}

export type Executable = WasmExecutable | AssetExecutable;

export interface SourceRef {
  collection: "deployments" | "installations";
  /** 1-based position in the supplied array. */
  index: number;
  source: string;
}

/** One normalized contract-creation record. */
export interface DeploymentRecord {
  index: number;
  contractId: string;
  /** Ledger sequence as a decimal string — never a float. */
  ledger: string;
  source: string;
  executable: Executable;
  /**
   * Current Wasm hash when the input supplied one.
   * `null` means the current code was not given — missing evidence, not "same as deployment".
   */
  currentWasmHash: string | null;
}

/** One normalized Wasm installation (upload) record. */
export interface InstallationRecord {
  index: number;
  wasmHash: string;
  ledger: string;
  source: string;
}

export interface IndexedInventory {
  network: NetworkIdentity;
  deployments: DeploymentRecord[];
  installations: InstallationRecord[];
  /** Identical repeats that were collapsed after indexing. */
  collapsedDeployments: number;
  collapsedInstallations: number;
}

export type CodePhase = "deployment" | "current";

export type ConflictKind = "duplicate_contract" | "installation_ledger";

export type InventoryFinding =
  | {
      kind: "reuse";
      wasmHash: string;
      phase: CodePhase;
      contractIds: string[];
      sources: SourceRef[];
    }
  | {
      kind: "missing_installation";
      wasmHash: string;
      phase: CodePhase;
      contractId: string;
      sources: SourceRef[];
    }
  | {
      kind: "conflict";
      conflict: ConflictKind;
      contractId?: string;
      wasmHash?: string;
      sources: SourceRef[];
    }
  | {
      kind: "code_changed";
      contractId: string;
      deploymentHash: string;
      currentHash: string;
      sources: SourceRef[];
    }
  | {
      kind: "orphan_installation";
      wasmHash: string;
      sources: SourceRef[];
    }
  | {
      kind: "current_code_unknown";
      contractId: string;
      sources: SourceRef[];
    };

export type EvidenceStatus = "complete" | "empty" | "incomplete";

export interface InventoryReport {
  network: NetworkIdentity;
  deployments: DeploymentRecord[];
  installations: InstallationRecord[];
  collapsedDeployments: number;
  collapsedInstallations: number;
  findings: InventoryFinding[];
  contractCount: number;
  wasmContractCount: number;
  nativeAssetCount: number;
  reuseCount: number;
  missingLinkCount: number;
  conflictCount: number;
  codeChangedCount: number;
  evidence: EvidenceStatus;
}

export interface InventoryInput {
  text: string;
}

export type InventorySource = { kind: "text" } | { kind: "file"; name: string } | { kind: "sample" };
