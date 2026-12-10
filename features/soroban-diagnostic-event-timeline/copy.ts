import type {
  DiagnosticTimelineErrorCode,
  EventOriginFilter,
} from "@/features/soroban-diagnostic-event-timeline/types";

export const copy = {
  bundleLabel: "RPC simulation/getTransaction JSON or base64 event XDR lines",
  bundleHint:
    "Supports simulateTransaction JSON (events), getTransaction JSON (diagnosticEventsXdr / events), or newline-separated DiagnosticEvent/ContractEvent XDR.",
  maxDepthLabel: "Max ScVal display depth (1-12)",
  maxDepthHint:
    "Caps nested Vec/Map rendering depth so deeply nested payloads never stall the browser.",
  submit: "Decode event timeline",
  loadNormalExample: "Load normal committed + diagnostic example",
  loadBoundaryExample: "Load failed call + nested/malformed example",
  emptyTitle: "No Soroban event bundle decoded yet",
  emptyDescription:
    "Paste a Soroban simulation response, getTransaction JSON, or DiagnosticEvent XDR list to inspect ordered events.",
  resultTitle: "Diagnostic event timeline summary",
  noticeTitle: "Evidence provenance notice",
  rowsTitle: "Ordered events",
  filterLabel: "Filter by event origin",
  noMatchingRows: "No events match the selected origin filter.",
  copySummaryLabel: "Copy decoded timeline JSON",
} as const;

export const filterLabels: Record<EventOriginFilter, string> = {
  all: "All events",
  committed_contract: "Committed contract events only",
  diagnostic_only: "Diagnostic / system events only",
  failed_context: "Failed call / malformed context",
};

export const errorCopy: Record<
  DiagnosticTimelineErrorCode,
  { title: string; description: string }
> = {
  empty_input: {
    title: "Paste an event bundle and display depth",
    description:
      "Provide a Soroban JSON response or base64 DiagnosticEvent XDR lines along with a depth cap (1-12).",
  },
  invalid_input: {
    title: "Invalid depth or prohibited secret seed",
    description:
      "Set ScVal display depth between 1 and 12, and never paste Stellar secret seeds (S...).",
  },
  malformed_data: {
    title: "Could not decode Soroban event bundle",
    description:
      "Confirm the input is valid JSON or valid base64 DiagnosticEvent / ContractEvent XDR strings.",
  },
  unsupported_variant: {
    title: "Unsupported event container variant",
    description:
      "Expected Soroban DiagnosticEvent, ContractEvent, simulateTransaction, or getTransaction event payloads.",
  },
  too_large: {
    title: "Event bundle exceeds bounded limits",
    description:
      "Keep bundles within 131,072 characters, 200 events, and 16,384 base64 characters per event.",
  },
};
