export type DiagnosticTimelineErrorCode =
  | "empty_input"
  | "invalid_input"
  | "malformed_data"
  | "unsupported_variant"
  | "too_large";

export type EvidenceSourceKind =
  | "simulation_response"
  | "transaction_result"
  | "raw_xdr_list";

export type DecodedEventType = "contract" | "diagnostic" | "system";

export type EventOriginFilter =
  | "all"
  | "committed_contract"
  | "diagnostic_only"
  | "failed_context";

export interface RawDiagnosticTimelineInput {
  bundleText: string;
  maxDepth: string;
}

export interface ValidatedDiagnosticTimelineInput {
  bundleText: string;
  maxDepth: number;
}

export interface DecodedDiagnosticEventRow {
  sequenceIndex: number;
  status: "decoded" | "malformed";
  eventType: DecodedEventType | "unknown";
  originLabel:
    | "committed_contract_event"
    | "simulation_diagnostic"
    | "diagnostic_event"
    | "system_event"
    | "malformed_entry";
  inSuccessfulContractCall: boolean | null;
  contractId: string | null;
  topics: string[];
  dataFormatted: string;
  depthTruncated: boolean;
  errorDetail?: string;
}

export interface DiagnosticTimelineSummary {
  sourceKind: EvidenceSourceKind;
  totalEvents: number;
  committedContractCount: number;
  diagnosticCount: number;
  systemCount: number;
  failedCallCount: number;
  malformedCount: number;
  depthTruncatedCount: number;
  provenanceNote: string;
  events: DecodedDiagnosticEventRow[];
}
