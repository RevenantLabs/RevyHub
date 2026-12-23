import type { ConversionGraphErrorCode, EmptyReason } from "@/features/conversion-graph/types";

export const copy = {
  description:
    "Paste public order book and pool snapshots. The graph lists named conversions and simple candidate routes. It does not estimate executable liquidity or a price.",
  snapshotLabel: "Snapshot JSON",
  snapshotHint:
    "Order books contribute a selling→buying edge. Pools contribute both directions. Keep issuers on credit assets. Secret keys are rejected.",
  hopLimitLabel: "Hop limit",
  hopLimitHint: "Integer from 1 to 6. Routes longer than this limit are omitted.",
  sourceLabel: "Source asset",
  sourceHint: "Use native, XLM, or CODE:GISSUER. The issuer is part of the asset identity.",
  destinationLabel: "Destination asset",
  destinationHint: "Same format as the source. USDC from two issuers is two different assets.",
  fileLabel: "Local snapshot file",
  fileHint: "Optional JSON file. Size is checked before the file is read. Nothing is uploaded.",
  submit: "Build route graph",
  loading: "Building graph…",
  reset: "Reset",
  loadSample: "Load annotated sample",
  replaceHint: "Replace the snapshot with your own JSON, then build again. Old results are cleared when the form changes.",
  emptyTitle: "No conversion graph yet",
  emptyDescription:
    "Load the annotated sample or paste a snapshot to inspect venues, disconnected components and candidate routes.",
  resultTitle: "Conversion graph",
  summaryTitle: "Summary",
  detailTitle: "Detail",
  edgesTitle: "Directed venue edges",
  exclusionsTitle: "Excluded rows",
  routesTitle: "Candidate routes",
  componentsTitle: "Connected components",
  incompleteTitle: "Incomplete evidence",
  connectivityNotice:
    "These edges name conversions present in the supplied snapshots. They do not imply executable liquidity, depth or pricing.",
  truncatedNotice: "Route listing stopped at the display cap. Raise the hop limit only after narrowing the snapshot.",
  noRoutes: "No simple candidate route matches this source, destination and hop limit.",
  noExclusions: "No rows were excluded.",
  sampleAnnotation:
    "Sample: XLM reaches EURC through two parallel XLM→USDC books and one USDC/EURC pool. A second USDC issuer stays distinct. BTC and GOLD form a separate component. A cycle XLM→USDC→EURC→XLM is present and is not followed past simple paths.",
  expectedSample:
    "Expected: two 2-hop routes from native to EURC, hop limit 3, two components, no prices.",
  keyboardHint: "Use Tab to move through the summary, then expand a route or edge with Enter or Space.",
  sourceData: "Source venue",
  hopCount: "Hops",
  emptyReasons: {
    none: "",
    no_path: "The assets sit in the same component, but no simple directed path exists.",
    hop_limit: "A longer simple path exists, but it needs more hops than the selected limit.",
    disconnected: "Source and destination are not in the same connected component.",
    no_edges: "The snapshot produced no usable conversion edges."
  } satisfies Record<EmptyReason, string>
} as const;

export const errorCopy: Record<
  ConversionGraphErrorCode,
  { title: string; description: string }
> = {
  empty_snapshot: {
    title: "Paste a snapshot first",
    description: "Add order book or pool JSON in the snapshot field, or load the annotated sample."
  },
  empty_hop_limit: {
    title: "Enter a hop limit",
    description: "Choose an integer from 1 to 6 so route search stays bounded."
  },
  empty_source: {
    title: "Enter a source asset",
    description: "Name the starting asset as native, XLM, or CODE:GISSUER."
  },
  empty_destination: {
    title: "Enter a destination asset",
    description: "Name the target asset as native, XLM, or CODE:GISSUER."
  },
  input_too_large: {
    title: "Input is too large",
    description: "Shorten the snapshot or asset labels and keep the venue count at 200 or fewer."
  },
  file_too_large: {
    title: "File is too large",
    description: "Choose a JSON snapshot smaller than 400 KB, or paste a shorter excerpt."
  },
  secret_key: {
    title: "Secret key rejected",
    description: "Remove any S… secret seed. This tool only accepts public asset and snapshot data."
  },
  invalid_json: {
    title: "Snapshot is not valid JSON",
    description: "Fix the JSON syntax in the snapshot field and try again."
  },
  invalid_snapshot: {
    title: "Snapshot shape is not usable",
    description: "Use an object with optional network, snapshotId, orderBooks and pools arrays. Check the named field."
  },
  invalid_network: {
    title: "Network is not recognised",
    description: "Set network to testnet, mainnet or public, or omit it."
  },
  invalid_hop_limit: {
    title: "Hop limit is not valid",
    description: "Enter a whole number from 1 to 6 in the hop limit field."
  },
  invalid_source: {
    title: "Source asset is not valid",
    description: "Use native, XLM, or CODE:GISSUER with a checksummed G address."
  },
  invalid_destination: {
    title: "Destination asset is not valid",
    description: "Use native, XLM, or CODE:GISSUER with a checksummed G address."
  },
  invalid_venue: {
    title: "A venue row is not valid",
    description: "Fix the named order book or pool row, including asset codes and issuers, then rebuild."
  },
  request_failed: {
    title: "The graph could not be built",
    description: "Reset the form and paste the snapshot again. This tool does not call the network."
  }
};

export const exclusionCopy = {
  self_conversion: "Selling and buying assets are the same identity, so the row was excluded.",
  empty_book: "Bids and asks are both empty, so the order book does not evidence a conversion.",
  missing_id: "The venue has no id, so provenance cannot be kept distinct."
} as const;
