import type { InventoryErrorCode } from "@/features/deployment-inventory/types";
import { MAX_DEPLOYMENTS, MAX_FILE_BYTES, MAX_INPUT_CHARS, MAX_INSTALLATIONS } from "@/features/deployment-inventory/schema";

export const copy = {
  formLabel: "Deployment inventory JSON",
  formHint: `Paste decoded contract creations and Wasm installations for one network. Ledgers are decimal strings. Up to ${MAX_INPUT_CHARS.toLocaleString("en-US")} characters, ${MAX_DEPLOYMENTS} deployments and ${MAX_INSTALLATIONS} installations. Never paste a secret key that starts with S.`,
  formPlaceholder: '{ "network": "testnet", "deployments": [], "installations": [] }',
  fileLabel: "Or choose a JSON file",
  fileHint: `Read in this browser only. Up to ${MAX_FILE_BYTES.toLocaleString("en-US")} bytes.`,
  loadSample: "Load sample",
  submit: "Build inventory",
  working: "Indexing locally…",
  reset: "Reset",

  emptyTitle: "No inventory built yet",
  emptyDescription:
    "Load the annotated sample or paste your own decoded records. Contract IDs, ledgers, executable variants and Wasm hashes are indexed in this browser. Nothing is uploaded, signed or submitted.",

  sampleTitle: "Annotated sample",
  sampleDescription:
    "The sample deploys two Wasm contracts that share one hash, one native-asset contract, and one Wasm contract whose installation is missing. One shared-code contract later upgraded, so its deployment-time hash and current hash differ.",
  sampleExpectedTitle: "Expected sample output",
  sampleExpected:
    "4 contracts, 1 deployment-time reuse of the shared hash, 1 native asset executable, 1 missing installation, 1 code change since deployment. Evidence is incomplete because of the missing installation.",

  loadingTitle: "Processing locally",
  loadingDescription: "Bounding, parsing and joining the records in this browser. Nothing is sent anywhere.",

  invalidTitle: "The inventory could not be built",
  emptyResultTitle: "Empty result",
  emptyResultDescription:
    "The document is valid and names a network, but it contains no deployments and no installations. Add records, or load the sample.",
  incompleteTitle: "Evidence is incomplete",
  incompleteDescription:
    "At least one Wasm hash has no installation record, current code was not supplied, or two records conflict. Missing links are labelled incomplete — they are not treated as proof that the code was never installed.",
  completeTitle: "Every Wasm hash in this inventory has an installation record",
  completeDescription:
    "Deployment-time hashes and current hashes were joined to the supplied installations without a missing link or a conflict.",

  summaryTitle: "Summary",
  recordsTitle: "Indexed records",
  recordsDescription: "Normalized deployments and installations, including rows that later conflict or stay unlinked.",
  reuseTitle: "Code reuse and links",
  reuseDescription: "Each finding names the source rows it was derived from.",
  exclusionsTitle: "Collapsed repeats",
  noExclusions: "No identical repeats were collapsed.",
  collapsedDeployments: "Identical deployment repeats collapsed",
  collapsedInstallations: "Identical installation repeats collapsed",

  labelNetwork: "Network",
  labelPassphrase: "Network passphrase",
  labelContracts: "Contracts",
  labelWasm: "Wasm executables",
  labelNative: "Native asset executables",
  labelInstallations: "Installations",
  labelReuse: "Reuse groups",
  labelMissing: "Missing installations",
  labelConflicts: "Conflicts",
  labelChanged: "Code changed since deployment",
  labelEvidence: "Evidence",
  labelSource: "Input source",
  sourcePasted: "Pasted text",
  sourceSample: "Annotated sample",
  sourceFile: "File: {name}",

  columnContract: "Contract ID",
  columnLedger: "Ledger",
  columnExecutable: "Executable",
  columnDeployHash: "Deployment Wasm hash",
  columnCurrentHash: "Current Wasm hash",
  columnSource: "Source",
  columnHash: "Wasm hash",
  currentUnknown: "Not supplied",
  assetNoHash: "None (asset executable)",

  skipSummary: "Skip to summary",
  skipRecords: "Skip to indexed records",
  skipReuse: "Skip to reuse findings",

  findingReuse: "Shared code",
  findingMissing: "Missing installation",
  findingConflict: "Conflicting records",
  findingChanged: "Code changed since deployment",
  findingOrphan: "Installation not referenced by any deployment",
  findingUnknownCurrent: "Current code not supplied",

  noFindings: "No reuse, missing links or conflicts in this inventory.",
  limitsTitle: "Known limits",
  limits: [
    "Only the decoded records you supply are indexed. The tool does not fetch ledger history.",
    "Ledger sequences are decimal strings from 1 to 4,294,967,295. JSON numbers are refused so values above Number.MAX_SAFE_INTEGER stay exact.",
    "Supported executable variants: wasm and stellar_asset (native XLM or a credit asset with issuer).",
    "Deployment-time Wasm hashes and current Wasm hashes are stored separately. A missing current hash is incomplete evidence, not an assumption that the code is unchanged.",
    "An installation that no deployment references is listed as unreferenced, not as reuse."
  ]
} as const;

export const errorCopy: Record<InventoryErrorCode, { title: string; description: string }> = {
  empty_input: {
    title: "Paste an inventory document first",
    description: "The text is empty. Load the annotated sample or paste a JSON object with network, deployments and installations."
  },
  too_large: {
    title: "That input is larger than this tool will parse",
    description: `Stay within ${MAX_INPUT_CHARS.toLocaleString("en-US")} characters, ${MAX_FILE_BYTES.toLocaleString("en-US")} file bytes, ${MAX_DEPLOYMENTS} deployments and ${MAX_INSTALLATIONS} installations. Split a larger export and inventory each part.`
  },
  secret_key_rejected: {
    title: "That looks like a secret key",
    description:
      "Values starting with S are secret seeds. This tool discarded the input without checking or displaying it. Treat that key as compromised if you pasted it anywhere else, and never share it."
  },
  invalid_json: {
    title: "That text is not a JSON object",
    description: "Paste a single JSON object with network, deployments and installations. Trailing commas and comments are not accepted."
  },
  invalid_network: {
    title: "Name the network",
    description:
      "Set network to testnet, public, or the exact Stellar passphrase. The inventory belongs to one network and is not mixed across networks."
  },
  invalid_record: {
    title: "A row or field is invalid",
    description: "Fix the named collection, row and field, then build the inventory again. Ledgers must be decimal strings; contract IDs must be C… addresses; Wasm hashes must be 64 hex characters."
  },
  unsupported_variant: {
    title: "That executable variant is not supported",
    description: "Use variant wasm with a wasmHash, or stellar_asset with asset native or { code, issuer }. Other variants are refused rather than guessed at."
  },
  read_failed: {
    title: "The file could not be read",
    description: "Your browser could not read the selected file. Select it again, or paste the JSON instead."
  }
};

export function errorDescription(code: InventoryErrorCode, location: string): string {
  const base = errorCopy[code].description;
  return location ? `${location}. ${base}` : base;
}
