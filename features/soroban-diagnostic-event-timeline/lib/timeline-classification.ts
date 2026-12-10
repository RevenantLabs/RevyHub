import type { DecodedDiagnosticBundle } from "@/features/soroban-diagnostic-event-timeline/lib/diagnostic-decode";
import type {
  DecodedDiagnosticEventRow,
  DiagnosticTimelineSummary,
  EvidenceSourceKind,
} from "@/features/soroban-diagnostic-event-timeline/types";

function buildOriginLabel(
  status: "decoded" | "malformed",
  sourceKind: EvidenceSourceKind,
  eventType: DecodedDiagnosticEventRow["eventType"],
): DecodedDiagnosticEventRow["originLabel"] {
  if (status === "malformed") return "malformed_entry";
  if (eventType === "system") return "system_event";
  if (eventType === "diagnostic") return "diagnostic_event";
  if (sourceKind === "simulation_response") return "simulation_diagnostic";
  return "committed_contract_event";
}

/**
 * Classify decoded events into committed contract events vs simulation/diagnostic
 * evidence without inferring an unproven cross-contract call hierarchy.
 */
export function classifyDiagnosticTimeline(
  decoded: DecodedDiagnosticBundle,
): DiagnosticTimelineSummary {
  let committedContractCount = 0;
  let diagnosticCount = 0;
  let systemCount = 0;
  let failedCallCount = 0;
  let malformedCount = 0;
  let depthTruncatedCount = 0;

  const events: DecodedDiagnosticEventRow[] = decoded.items.map((item) => {
    const originLabel = buildOriginLabel(
      item.status,
      decoded.sourceKind,
      item.eventType,
    );

    if (item.status === "malformed") malformedCount += 1;
    if (originLabel === "committed_contract_event") committedContractCount += 1;
    if (
      originLabel === "diagnostic_event" ||
      originLabel === "simulation_diagnostic"
    ) {
      diagnosticCount += 1;
    }
    if (originLabel === "system_event") systemCount += 1;
    if (item.inSuccessfulContractCall === false) failedCallCount += 1;
    if (item.depthTruncated) depthTruncatedCount += 1;

    return {
      sequenceIndex: item.sequenceIndex,
      status: item.status,
      eventType: item.eventType,
      originLabel,
      inSuccessfulContractCall: item.inSuccessfulContractCall,
      contractId: item.contractId,
      topics: item.topics,
      dataFormatted: item.dataFormatted,
      depthTruncated: item.depthTruncated,
      errorDetail: item.errorDetail,
    };
  });

  const provenanceNote =
    decoded.sourceKind === "simulation_response"
      ? "Simulation evidence only: recorded events reflect preflight simulation, not ledger-committed state. Flat event order does not prove parent/child call hierarchy."
      : decoded.sourceKind === "transaction_result"
        ? "Transaction bundle: committed contract events (inSuccessfulContractCall=true, type=contract) are kept separate from diagnostic/system events and failed-call traces."
        : "Raw XDR list: contract events and diagnostic/system events are ordered as supplied without inferring committed ledger state or unverified call trees.";

  return {
    sourceKind: decoded.sourceKind,
    totalEvents: events.length,
    committedContractCount,
    diagnosticCount,
    systemCount,
    failedCallCount,
    malformedCount,
    depthTruncatedCount,
    provenanceNote,
    events,
  };
}
