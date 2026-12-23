import type {
  AssetIdentity,
  CodePhase,
  ConflictKind,
  EvidenceStatus,
  Executable,
  InventoryErrorDetail,
  InventoryFinding,
  NetworkIdentity,
  SourceRef
} from "@/features/deployment-inventory/types";

/** Exact ledger sequence. Never grouped in a way that could be read as a float. */
export function formatLedger(ledger: string): string {
  return ledger;
}

export function formatWasmHash(hash: string): string {
  return hash.toLowerCase();
}

export function formatNetwork(network: NetworkIdentity): string {
  return network.id === "public" ? "Public network" : "Test network";
}

export function formatAsset(asset: AssetIdentity): string {
  return asset.kind === "native" ? "XLM (native)" : `${asset.code}:${asset.issuer}`;
}

export function formatExecutable(executable: Executable): string {
  if (executable.variant === "wasm") return `Wasm ${formatWasmHash(executable.wasmHash)}`;
  return `Stellar asset ${formatAsset(executable.asset)}`;
}

export function formatSource(ref: SourceRef): string {
  const collection = ref.collection === "deployments" ? "Deployment" : "Installation";
  return `${collection} ${ref.index}: ${ref.source}`;
}

export function formatPhase(phase: CodePhase): string {
  return phase === "deployment" ? "deployment-time code" : "current code";
}

export function formatConflict(kind: ConflictKind): string {
  return kind === "duplicate_contract"
    ? "The same contract ID appears with disagreeing deployment fields"
    : "The same Wasm hash is installed on disagreeing ledgers";
}

export function formatEvidence(status: EvidenceStatus): string {
  if (status === "empty") return "No records supplied";
  if (status === "incomplete") return "Some links or current hashes are missing";
  return "Installations cover every supplied Wasm hash";
}

export function formatLocation(detail: InventoryErrorDetail | undefined): string {
  if (!detail) return "";
  const parts: string[] = [];
  if (detail.collection !== "document" && detail.collection !== "network") {
    parts.push(detail.collection);
  }
  if (detail.index !== undefined) parts.push(`row ${detail.index}`);
  if (detail.field) parts.push(detail.field);
  return parts.join(", ");
}

export function findingAnchor(finding: InventoryFinding, ordinal: number): string {
  return `finding-${finding.kind}-${ordinal}`;
}

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match
  );
}
