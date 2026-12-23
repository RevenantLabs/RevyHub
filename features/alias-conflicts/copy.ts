import type { AliasErrorCode } from "@/features/alias-conflicts/types";

export const copy = {
  firstLabel: "First address book JSON", secondLabel: "Second address book JSON",
  inputHint: "Paste a JSON export or choose a local JSON file. Each export has a network and up to 100 contacts.",
  chooseFile: "Choose JSON file", sample: "Load annotated sample", reset: "Reset", submit: "Compare address books", working: "Comparing…",
  emptyTitle: "No address books compared", emptyDescription: "Load the sample or paste two exports to inspect alias mappings.",
  resultTitle: "Comparison summary", conflictTitle: "Aliases pointing to different destinations", labelsTitle: "Multiple labels for one destination",
  sourceTitle: "Parsed contacts", excludedTitle: "Excluded duplicate rows", noFindings: "No conflicts or alternate labels found in these exports.",
  incompleteTitle: "Incomplete evidence", incompleteDescription: "At least one export has no contacts. Add its rows before treating this as a clean comparison.",
  conflictCount: "Alias conflicts", labelCount: "Destinations with multiple labels", parsedCount: "Parsed contacts", excludedCount: "Excluded duplicates",
  sourceLink: "Inspect source", normalizedAlias: "Comparison alias", importedAddress: "Imported address", assetIssuer: "Asset issuer", duplicateReason: "Repeated alias and destination in this export",
  fileTooLarge: "The file exceeds 32,000 bytes. Choose a smaller JSON export.", fileReadFailed: "The file could not be read. Choose another local JSON file.",
  statusIdle: "Awaiting input", statusEmpty: "No findings", statusIncomplete: "Incomplete evidence", statusFindings: "Findings found",
  sourceReference: (source: number, row: number) => `Export ${source}, row ${row}`,
  muxedReference: (id: string) => `muxed ID ${id}`,
  inputReference: "Input"
} as const;

export const errorCopy: Record<AliasErrorCode, { title: string; description: string }> = {
  empty_input: { title: "An export is missing", description: "Paste JSON or load a file in this export." },
  too_large: { title: "Export exceeds the limit", description: "Use at most 32,000 characters and 100 contacts per export." },
  invalid_json: { title: "JSON cannot be parsed", description: "Correct the JSON syntax at the indicated export." },
  invalid_shape: { title: "Export structure is invalid", description: "Use an object with network and a contacts array; each contact must be an object." },
  invalid_network: { title: "Network is invalid", description: "Set network to testnet or mainnet." },
  invalid_alias: { title: "Alias is invalid", description: "Use a nonempty alias of at most 80 characters without control characters." },
  invalid_address: { title: "Address is invalid", description: "Use a checksummed G or M Stellar address." },
  invalid_muxed_id: { title: "Muxed ID is invalid", description: "Use an exact unsigned 64-bit decimal string matching the M address, if present." },
  secret_key: { title: "Private key rejected", description: "Remove the private key from the export before trying again. The rejected text was cleared." }
};
