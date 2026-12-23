import type {
  FindingKind,
  IncompleteReason,
  JsonType,
  ResponseShapesErrorCode
} from "@/features/response-shapes/types";

export const copy = {
  bundleLabel: "Horizon response samples",
  bundleHint:
    "Paste a JSON object with baseline and candidate arrays. Each sample needs id, endpoint and body. Up to 262,144 characters; nothing is uploaded.",
  submit: "Compare response shapes",
  working: "Comparing locally…",
  reset: "Reset",
  loadSample: "Load annotated sample",

  emptyTitle: "No response shapes compared yet",
  emptyDescription:
    "Load the annotated sample or paste two sets of Horizon JSON responses. Field paths, types and presence counts are inferred in this browser. Array positions are never treated as field names.",

  loadingTitle: "Processing locally",
  loadingDescription: "Parsing the pasted samples and comparing field shapes in this browser. Nothing is sent anywhere.",

  sampleNote:
    "The annotated sample adds home_domain and memo, drops paging_token, makes last_modified_time nullable, changes signers[].weight from number to string, and includes empty balances, mixed payment records, and a fee-stats endpoint that exists only on the baseline.",
  expectedTitle: "Expected output for the annotated sample",
  expectedItems: [
    "GET /accounts/{account_id}: paging_token absent on the candidate",
    "GET /accounts/{account_id}: last_modified_time nullable on the candidate",
    "GET /accounts/{account_id}: home_domain, memo, balances[].buying_liabilities and flags.auth_clawback_enabled newly observed",
    "GET /accounts/{account_id}: signers[].weight type-changing (number → string)",
    "GET /accounts/{account_id}/payments: _embedded.records[].amount type-changing (string → number)",
    "GET /fee_stats: incomplete evidence — the endpoint is only on the baseline",
    "No finding is labelled a guaranteed breaking change"
  ],

  summaryTab: "Summary",
  samplingTab: "Sampling",
  comparisonTab: "Comparison",
  viewsLabel: "Result views",

  overviewTitle: "Overview",
  disclaimer:
    "This is a sampled shape review. A difference here is not a guaranteed breaking change: the other provider may still emit a field that these samples did not show.",
  labelNetwork: "Network identity",
  networkUnknown: "Not provided",
  labelBaselineSamples: "Baseline samples",
  labelCandidateSamples: "Candidate samples",
  labelNewlyObserved: "Newly observed fields",
  labelAbsent: "Absent fields",
  labelNullable: "Nullable fields",
  labelTypeChanging: "Type-changing fields",

  emptyResultTitle: "No sampled shape differences",
  emptyResultDescription:
    "Every shared endpoint showed the same field paths, types and nullability in these samples. That is an empty result, not proof that the providers are identical.",
  incompleteTitle: "Evidence is incomplete",
  incompleteDescription:
    "At least one endpoint, empty array or mixed-type list could not be fully compared. Affected fields are listed for review rather than treated as confirmed absences.",
  reviewTitle: "Sampled differences need review",
  reviewDescription:
    "The samples differ. Review each finding against the source samples. None of these rows is a guaranteed breaking change.",

  samplingTitle: "Normalized inputs",
  samplingDescription:
    "Each endpoint lists inferred field paths, observed JSON types and how many samples contained the path. Array elements are merged under [] rather than numbered.",
  exclusionsTitle: "Exclusions and limits on inference",
  exclusionsEmpty: "No empty arrays or mixed element types were excluded from field inference.",
  columnEndpoint: "Endpoint",
  columnPath: "Path",
  columnTypes: "Types",
  columnPresence: "Presence",
  columnSamples: "Samples",
  columnSide: "Side",
  columnReason: "Reason",

  comparisonTitle: "Shape findings",
  comparisonEmpty: "No newly observed, absent, nullable or type-changing fields were found.",
  columnKind: "Kind",
  columnBaseline: "Baseline",
  columnCandidate: "Candidate",
  linkToSample: "Sample {id}",
  incompleteListTitle: "Incomplete evidence",
  noIncomplete: "Every shared endpoint had comparable field evidence.",

  limitsTitle: "Known limits",
  limits: [
    "Sampling cannot prove a breaking change. Findings stay labelled for review.",
    "Array positions are never field names; elements share the path prefix [].",
    "An empty array records the array path only; element fields stay unobserved.",
    "JSON numbers keep their original token. Integers are never rounded through floating point.",
    "Input is bounded to 262,144 characters, 32 samples per side, depth 24 and 8,000 nodes before any shape walk.",
    "A pasted secret key is refused on the S prefix and is never displayed."
  ]
} as const;

export const kindLabels: Record<FindingKind, string> = {
  newly_observed: "Newly observed",
  absent: "Absent",
  nullable: "Nullable",
  type_changing: "Type-changing"
};

export const jsonTypeLabels: Record<JsonType, string> = {
  null: "null",
  boolean: "boolean",
  number: "number",
  string: "string",
  array: "array",
  object: "object"
};

export const incompleteLabels: Record<IncompleteReason, string> = {
  endpoint_only_on_one_side: "Endpoint present on only one side",
  empty_array: "Empty array hid element fields",
  thin_sample: "Fewer than two samples on a side",
  mixed_element_types: "Mixed element types in one array"
};

export const exclusionLabels = {
  empty_array: "Empty array: element fields were not inferred",
  mixed_element_types: "Mixed element types: both shapes were recorded"
} as const;

export const errorCopy: Record<ResponseShapesErrorCode, { title: string; description: string }> = {
  empty_input: {
    title: "Paste a response bundle",
    description: "The samples field is empty. Load the annotated sample or paste JSON with baseline and candidate arrays."
  },
  secret_key: {
    title: "A secret key was refused",
    description:
      "Input that starts with S, or that contains a secret seed, is rejected before any other check and is never displayed. Paste public Horizon responses only."
  },
  input_too_large: {
    title: "That input is larger than the bound",
    description:
      "The bundle is limited to 262,144 characters and strings to 8,192 characters. Split the samples or remove unused payload fields, then try again."
  },
  malformed_json: {
    title: "That text is not readable JSON",
    description: "Fix the syntax at the reported line, then compare again. Trailing commas and comments are not supported."
  },
  invalid_shape: {
    title: "The bundle is missing a required field",
    description:
      "Provide a JSON object with non-empty baseline and candidate arrays. An optional network string is kept as identity and is not contacted."
  },
  too_many_samples: {
    title: "Too many samples on one side",
    description: "Each side accepts at most 32 samples. Remove extra rows, then compare again."
  },
  too_deep: {
    title: "A response body is nested too deeply",
    description: "Bodies are limited to 24 levels. Flatten or trim the pasted response, then compare again."
  },
  too_many_nodes: {
    title: "The bundle has too many JSON values",
    description: "Processing stops at 8,000 nodes. Remove unused nested records, then compare again."
  },
  invalid_sample: {
    title: "A sample is missing a required field",
    description: "Each sample needs a string id, a string endpoint and a body. Use the row and field named in the error."
  },
  duplicate_id: {
    title: "Two samples on one side share an id",
    description: "Sample ids must be unique on each side so findings can point back to a single source row."
  }
};

export function errorTitleFor(
  code: ResponseShapesErrorCode,
  reference: string
): string {
  const title = errorCopy[code].title;
  return reference ? `${title} (${reference})` : title;
}
