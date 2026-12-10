import type {
  FootprintFilter,
  TtlComparatorErrorCode,
} from "@/features/ttl-extension-cost-comparator/types";

export const copy = {
  baselineLabel: "Baseline simulation + envelope JSON",
  baselineHint:
    "Paste JSON containing { envelopeXdr, simulation: { minResourceFee, cost, transactionData, error? } }.",
  candidateLabel: "Candidate simulation + envelope JSON",
  candidateHint:
    "Second extendFootprintTtl run to compare resource costs and footprint coverage against.",
  networkLabel: "Network passphrase",
  networkHint: "Used strictly for offline XDR decoding.",
  submit: "Compare TTL simulations",
  loadNormalExample: "Load normal extension pair",
  loadBoundaryExample: "Load failed / large fee / added keys example",
  emptyTitle: "No TTL simulations compared yet",
  emptyDescription:
    "Provide two recorded extendFootprintTtl simulation bundles to compare target ledgers, CPU/read/write resource costs, fees, and footprint key changes.",
  resultTitle: "TTL extension comparison overview",
  metricsTitle: "Resource cost and fee deltas",
  footprintTitle: "Footprint key coverage diff",
  gapsTitle: "Missing metrics and simulation warnings",
  filterLabel: "Show footprint keys",
  noMatchingKeys: "No footprint keys match the selected filter.",
  copySummaryLabel: "Copy comparison JSON",
} as const;

export const filterLabels: Record<FootprintFilter, string> = {
  all: "All footprint keys",
  added: "New keys in candidate",
  missing: "Missing from candidate",
  shared: "Shared keys",
};

export const errorCopy: Record<
  TtlComparatorErrorCode,
  { title: string; description: string }
> = {
  empty_input: {
    title: "Enter both simulation bundles and a network passphrase",
    description:
      "Provide baseline and candidate extendFootprintTtl simulation JSON payloads before comparing.",
  },
  invalid_input: {
    title: "Input rejected",
    description:
      "Check simulation payload fields and ensure no Stellar secret seeds (S...) are pasted.",
  },
  malformed_data: {
    title: "Could not decode simulation or envelope XDR",
    description:
      "Confirm both payloads are valid JSON containing base64 transaction envelopes matching the selected network.",
  },
  unsupported_variant: {
    title: "Operation is not extendFootprintTtl",
    description:
      "Both transaction envelopes must carry an extendFootprintTtl operation to compare TTL extension targets cleanly.",
  },
  too_large: {
    title: "Simulation payload exceeds offline size limit",
    description:
      "Keep each simulation payload under 131,072 characters for local decoding.",
  },
};
