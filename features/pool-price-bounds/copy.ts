import type {
  BoundRelation,
  IdentityCheck,
  NetworkName,
  PoolPriceBoundsErrorCode
} from "@/features/pool-price-bounds/types";

export const copy = {
  formLabel: "Deposit and pool snapshot JSON",
  formHint:
    "Paste one JSON document with a decoded liquidityPoolDeposit instruction and the matching pool snapshot. Processing stays in this browser. Secret keys are rejected.",
  submit: "Review price bounds",
  processing: "Reviewing locally…",
  loadSample: "Load annotated sample",
  replaceHint: "Edit the JSON to replace the sample with your own public data.",
  reset: "Reset",
  sampleTitle: "Annotated sample",
  sampleNotes:
    "The sample uses native XLM and USDC in protocol order, a matching constant-product pool ID, and a reserve ratio of 1/2 inside the inclusive range 1/4 to 3/4. Expected result: within range, distance 1/4 to each bound. Loading the sample replaces the form. Reset clears the form and any previous result.",
  emptyTitle: "No review yet",
  emptyDescription:
    "Load the annotated sample or paste a decoded deposit and pool snapshot. The tool checks identity, reserve order and whether the observed reserve ratio sits inside the submitted bounds.",
  resultTitle: "Price bounds review",
  summaryTab: "Summary",
  detailTab: "Detail",
  tabsLabel: "Review views",
  identityLabel: "Pool identity",
  networkLabel: "Network",
  networkAbsent: "Not supplied",
  ratioLabel: "Observed reserve ratio",
  rangeLabel: "Submitted range",
  withinLabel: "Range verdict",
  withinRange: "Within the submitted range",
  outsideRange: "Outside the submitted range",
  distanceMinLabel: "Distance to minimum bound",
  distanceMaxLabel: "Distance to maximum bound",
  minPriceLabel: "Minimum price",
  maxPriceLabel: "Maximum price",
  assetALabel: "Reserve A",
  assetBLabel: "Reserve B",
  amountALabel: "Reserve A amount",
  amountBLabel: "Reserve B amount",
  maxAmountALabel: "Instruction maxAmountA",
  maxAmountBLabel: "Instruction maxAmountB",
  unusedAmounts:
    "Maximum deposit amounts are recorded from the instruction and are not used to predict execution or minted shares.",
  emptyPoolTitle: "Incomplete evidence",
  emptyPoolDescription:
    "The pool snapshot has zero reserves, so no observed reserve ratio exists. The tool does not invent a ratio from the instruction amounts.",
  emptyResultTitle: "Empty result",
  emptyResultDescription:
    "The document parsed, but the pool snapshot listed no reserves to compare. Add two ordered reserve rows and review again.",
  incompleteTitle: "Incomplete evidence",
  sourceLink: "Source",
  boundsTitle: "Normalized deposit and snapshot",
  comparisonTitle: "Reserve ratio comparison",
  exclusionTitle: "Exclusions",
  noShares:
    "This review does not estimate consumed amounts, price impact or minted pool shares.",
  depositSection: "Decoded deposit",
  poolSection: "Pool snapshot",
  feeLabel: "Pool fee",
  feeAbsent: "Fee not supplied; identity is checked by matching pool IDs only.",
  computedIdLabel: "Recomputed pool ID",
  issuesTitle: "Fix these fields",
  relationNames: {
    below: "below the bound",
    equal: "equal to the bound",
    above: "above the bound"
  } satisfies Record<BoundRelation, string>,
  identityNames: {
    id_match: "Deposit pool ID matches the snapshot ID",
    id_and_hash_match: "Deposit pool ID, snapshot ID and recomputed constant-product ID all match"
  } satisfies Record<IdentityCheck, string>,
  networkNames: {
    testnet: "testnet",
    mainnet: "mainnet",
    public: "public",
    unknown: "unknown"
  } satisfies Record<NetworkName, string>
} as const;

export const errorCopy: Record<PoolPriceBoundsErrorCode, { title: string; description: string }> = {
  empty_input: {
    title: "Paste a document first",
    description: "Load the annotated sample or paste JSON that contains both a deposit instruction and a pool snapshot."
  },
  input_too_large: {
    title: "That document is too large",
    description: "Keep the pasted JSON under 40,000 characters and try again."
  },
  secret_key_rejected: {
    title: "Remove the secret key",
    description: "This tool only accepts public data. Delete any value that starts with S and paste public identifiers instead."
  },
  malformed_json: {
    title: "The JSON could not be parsed",
    description: "Check commas, quotes and braces, then paste a single JSON object."
  },
  invalid_document: {
    title: "The document shape is not supported",
    description: "Use an object with deposit and pool fields. See the annotated sample for the accepted layout."
  },
  missing_deposit: {
    title: "Add the decoded deposit",
    description: "Include deposit.liquidityPoolId, maxAmountA, maxAmountB, minPrice and maxPrice."
  },
  missing_pool: {
    title: "Add the pool snapshot",
    description: "Include pool.id and two reserves with assets and amounts."
  },
  invalid_pool_id: {
    title: "A pool ID is not valid",
    description: "Use the 64-character hexadecimal pool ID on both the deposit and the snapshot."
  },
  pool_identity_mismatch: {
    title: "The pool identities do not match",
    description: "Make the deposit pool ID, snapshot ID and, when a fee is present, the recomputed pool ID describe the same pool."
  },
  invalid_reserve_count: {
    title: "The snapshot needs two reserves",
    description: "Provide exactly two reserve rows in protocol order: reserve A, then reserve B."
  },
  invalid_asset: {
    title: "A reserve asset is not valid",
    description: "Use native or CODE:GISSUER with a public issuer address. Do not paste a secret key."
  },
  identical_assets: {
    title: "The two reserves name the same asset",
    description: "A constant-product pool needs two different assets. Correct the reserve rows."
  },
  reserve_order_invalid: {
    title: "Reserve order is reversed",
    description: "Place the protocol-smaller asset first. Native XLM comes before issued assets."
  },
  invalid_amount: {
    title: "An amount is not valid",
    description: "Use non-negative decimal strings with at most seven places, and keep instruction maxima strictly positive."
  },
  invalid_price: {
    title: "A price bound is not a positive rational",
    description: "Set minPrice and maxPrice as { n, d } with positive int32 numerator and denominator."
  },
  reversed_bounds: {
    title: "The price bounds are reversed",
    description: "minPrice must be less than or equal to maxPrice. Swap the bounds or correct the fractions."
  },
  invalid_network: {
    title: "The network name is not supported",
    description: "Use testnet, mainnet, public, or omit the network field."
  },
  invalid_fee: {
    title: "The pool fee is not valid",
    description: "Use an integer fee in basis points from 0 to 10000, or omit the fee."
  },
  inconsistent_pool_state: {
    title: "The snapshot reserves and shares disagree",
    description: "Both reserves must be zero together, and total shares must be zero only for an empty pool."
  },
  empty_result: {
    title: "Empty result",
    description: "The pool snapshot listed no reserves. Add two ordered reserve rows and review again."
  },
  incomplete_evidence: {
    title: "Evidence is incomplete",
    description: "Supply both reserve amounts. An empty pool has no observed ratio to compare."
  },
  unexpected_failure: {
    title: "The review did not complete",
    description: "Reset the form, paste public JSON again, and retry. Do not include secret keys."
  }
};

export function issueCopy(code: PoolPriceBoundsErrorCode): string {
  return errorCopy[code].description;
}
