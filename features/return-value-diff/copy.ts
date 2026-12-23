import { fill } from "@/features/return-value-diff/lib/format";
import type {
  CaptureSide,
  CaptureStatus,
  DeltaStatus,
  ExclusionReason,
  ReturnValueDiffErrorCode,
  ReturnValueDiffErrorDetail
} from "@/features/return-value-diff/types";

export const copy = {
  beforeLabel: "Before simulation capture",
  beforeHint:
    "Paste a JSON capture, tagged ScVal JSON, or canonical base64 ScVal XDR. Up to 80,000 characters. Decoding stays in this browser.",
  afterLabel: "After simulation capture",
  afterHint:
    "The second capture, after a contract or input change. Same formats as the first field.",
  submit: "Compare return values",
  working: "Decoding locally…",
  reset: "Reset",
  loadSample: "Load annotated sample",

  emptyTitle: "No return values compared yet",
  emptyDescription:
    "Paste two captured simulation results. The tool decodes typed ScVal trees, ignores map entry order, and reports type changes even when the digits match.",

  sampleNote:
    "Sample loaded. Expected result: a type change at $ from i32 42 to u32 42. The digits match; the types do not.",
  sampleExpectedTitle: "Sample expectation",

  loadingTitle: "Processing locally",
  loadingDescription: "Decoding both captures in this browser. Nothing is sent anywhere.",

  overviewTitle: "Summary",
  detailsTitle: "Typed differences",
  inputsTitle: "Normalized captures",
  exclusionsTitle: "Exclusions",
  noExclusions: "No values were excluded.",

  identicalTitle: "The return values match",
  identicalDescription:
    "Both captures decoded fully and every compared path has the same type and value. Reordered map entries are not a difference.",
  emptyResultTitle: "Both simulations returned an empty value",
  emptyResultDescription:
    "Each capture succeeded with scvVoid. There is no payload to compare. This is not a failed simulation.",
  differencesTitle: "The return values differ",
  differencesDescription:
    "At least one path changed type, value, or membership. Open a changed branch to see the nested path.",
  incompleteTitle: "Evidence is incomplete",
  incompleteDescription:
    "At least one capture is missing a retval or contains an unsupported ScVal variant. Affected paths are labelled unknown rather than added or removed.",
  failedVsEmptyTitle: "A failed simulation is not an empty return",
  failedVsEmptyDescription:
    "One capture is a failed simulation and the other succeeded with scvVoid. Those outcomes are reported separately.",
  failedTitle: "A simulation failed",
  failedDescription:
    "A failed host run has no return value. Compare the error text with the other side rather than treating it as void.",

  unchangedCollapsed: "Unchanged branches ({count})",
  expandUnchanged: "Show unchanged branch at {path}",
  sourceLink: "Source path {path}",

  labelBefore: "Before",
  labelAfter: "After",
  labelBeforeStatus: "Before status",
  labelAfterStatus: "After status",
  labelChanged: "Changed paths",
  labelTypeChanged: "Type changes",
  labelAdded: "Added paths",
  labelRemoved: "Removed paths",
  labelUnknown: "Unknown paths",
  labelUnchanged: "Unchanged paths",

  limitsTitle: "Known limits",
  limits: [
    "Each paste is bounded to 80,000 characters before JSON is parsed.",
    "Nested vec and map values are walked to 16 levels and 256 entries.",
    "Integers are kept as decimal strings. An i32 and a u32 with the same digits are different types.",
    "Map entries are matched by key, so order is not a difference when keys and values match.",
    "Contract instances and ledger-key variants are unsupported and make the report incomplete."
  ]
} as const;

export const sideLabels: Record<CaptureSide, string> = {
  before: "Before",
  after: "After"
};

export const captureLabels: Record<CaptureStatus, string> = {
  failed: "Failed simulation",
  empty: "Empty return (void)",
  value: "Returned value",
  incomplete: "Incomplete evidence"
};

export const deltaLabels: Record<DeltaStatus, string> = {
  unchanged: "Unchanged",
  changed: "Changed",
  added: "Added",
  removed: "Removed",
  type_changed: "Type changed",
  unknown: "Unknown"
};

export const exclusionLabels: Record<ExclusionReason, string> = {
  unsupported_variant: "Unsupported ScVal variant",
  missing_retval: "Missing return value"
};

export const errorCopy: Record<ReturnValueDiffErrorCode, { title: string; description: string }> = {
  empty_input: {
    title: "Paste both captures first",
    description: "Fill the empty field with a JSON capture, tagged ScVal JSON, or base64 ScVal XDR, then compare again."
  },
  secret_key: {
    title: "A secret key was refused",
    description:
      "This tool never accepts or displays a secret seed. Remove it from the paste and use public simulation output only."
  },
  too_large: {
    title: "That paste is larger than 80,000 characters",
    description: "Shorten the capture so it stays within 80,000 characters, then compare again."
  },
  invalid_json: {
    title: "That capture is not readable JSON",
    description: "Fix the JSON syntax on the named line, or paste canonical base64 ScVal XDR instead."
  },
  invalid_capture: {
    title: "That document is not a simulation capture",
    description:
      "Use status plus retval, a host error, a results[0].xdr field, tagged ScVal JSON, or base64 XDR. Check the named path."
  },
  invalid_scval: {
    title: "A ScVal could not be decoded",
    description: "Check the named path. Integers must be decimal strings or safe JSON integers, and addresses must be G or C StrKeys."
  },
  out_of_range: {
    title: "An integer is outside its type width",
    description: "Keep the value inside the named ScVal width, for example i32 from -2147483648 to 2147483647."
  },
  too_deep: {
    title: "A value is nested too deeply",
    description: "Reduce vec or map nesting to 16 levels at the named path, then compare again."
  },
  too_many: {
    title: "A collection or string is too large",
    description: "Keep vec and map entries at 256 or fewer, and strings or bytes within 4,096 units, at the named path."
  },
  duplicate_map_key: {
    title: "A map repeats a key",
    description: "Each map key must be unique. Remove the duplicate at the named path and compare again."
  }
};

export function errorTitleFor(
  code: ReturnValueDiffErrorCode,
  detail: ReturnValueDiffErrorDetail | undefined
): string {
  const title = errorCopy[code].title;
  if (!detail) return title;
  const field = `${sideLabels[detail.field]} field`;
  if (detail.line) return `${field}, line ${detail.line}: ${title}`;
  if (detail.path) return `${field}, ${detail.path}: ${title}`;
  return `${field}: ${title}`;
}

export function errorDescriptionFor(
  code: ReturnValueDiffErrorCode,
  detail: ReturnValueDiffErrorDetail | undefined
): string {
  const base = errorCopy[code].description;
  if (!detail) return base;
  const bits = [base];
  if (detail.line) bits.push(`Look at line ${detail.line}.`);
  if (detail.path) bits.push(`Look at ${detail.path}.`);
  return bits.join(" ");
}

export function collapsedSummary(count: number): string {
  return fill(copy.unchangedCollapsed, { count });
}
