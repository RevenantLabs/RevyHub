import { StrKey, xdr } from "@stellar/stellar-sdk";
import {
  MAX_EVENT_XDR_BYTES,
  MAX_EVENTS_PER_BUNDLE,
  containsSecretSeed,
} from "@/features/soroban-diagnostic-event-timeline/schema";
import { formatScValBounded } from "@/features/soroban-diagnostic-event-timeline/lib/format";
import { DiagnosticDecodeError } from "@/features/soroban-diagnostic-event-timeline/lib/sorobanDiagnosticEventTimeline.errors";
import type {
  DecodedEventType,
  EvidenceSourceKind,
} from "@/features/soroban-diagnostic-event-timeline/types";

export interface RawDecodedEventItem {
  sequenceIndex: number;
  status: "decoded" | "malformed";
  eventType: DecodedEventType | "unknown";
  inSuccessfulContractCall: boolean | null;
  contractId: string | null;
  topics: string[];
  dataFormatted: string;
  depthTruncated: boolean;
  errorDetail?: string;
}

export interface DecodedDiagnosticBundle {
  sourceKind: EvidenceSourceKind;
  items: RawDecodedEventItem[];
}

const BASE64_PATTERN = /^[A-Za-z0-9+/]+={0,2}$/;

function extractRawListFromJson(parsed: unknown): {
  sourceKind: EvidenceSourceKind;
  entries: unknown[];
} {
  if (Array.isArray(parsed)) {
    return { sourceKind: "raw_xdr_list", entries: parsed };
  }
  if (typeof parsed !== "object" || parsed === null) {
    throw new DiagnosticDecodeError("malformed_data", "Unsupported JSON root.");
  }

  const obj = parsed as {
    diagnosticEventsXdr?: unknown;
    events?: unknown;
    result?: { events?: unknown; diagnosticEventsXdr?: unknown };
  };

  if (Array.isArray(obj.diagnosticEventsXdr)) {
    return { sourceKind: "transaction_result", entries: obj.diagnosticEventsXdr };
  }
  if (obj.result && Array.isArray(obj.result.diagnosticEventsXdr)) {
    return {
      sourceKind: "transaction_result",
      entries: obj.result.diagnosticEventsXdr,
    };
  }
  if (Array.isArray(obj.events)) {
    return { sourceKind: "simulation_response", entries: obj.events };
  }
  if (obj.result && Array.isArray(obj.result.events)) {
    return { sourceKind: "simulation_response", entries: obj.result.events };
  }

  throw new DiagnosticDecodeError(
    "unsupported_variant",
    "Expected diagnosticEventsXdr or events array in JSON bundle.",
  );
}

function decodeOneEventXdr(
  rawEntry: unknown,
  sequenceIndex: number,
  maxDepth: number,
): RawDecodedEventItem {
  let xdrStr = "";
  let explicitSuccess: boolean | null = null;

  if (typeof rawEntry === "string") {
    xdrStr = rawEntry.replace(/\s+/g, "");
  } else if (typeof rawEntry === "object" && rawEntry !== null) {
    const item = rawEntry as {
      xdr?: unknown;
      eventXdr?: unknown;
      inSuccessfulContractCall?: unknown;
    };
    const candidate =
      typeof item.xdr === "string"
        ? item.xdr
        : typeof item.eventXdr === "string"
          ? item.eventXdr
          : null;
    if (!candidate) {
      return {
        sequenceIndex,
        status: "malformed",
        eventType: "unknown",
        inSuccessfulContractCall: null,
        contractId: null,
        topics: [],
        dataFormatted: "",
        depthTruncated: false,
        errorDetail: `Event #${sequenceIndex} is missing a base64 XDR string.`,
      };
    }
    xdrStr = candidate.replace(/\s+/g, "");
    if (typeof item.inSuccessfulContractCall === "boolean") {
      explicitSuccess = item.inSuccessfulContractCall;
    }
  } else {
    return {
      sequenceIndex,
      status: "malformed",
      eventType: "unknown",
      inSuccessfulContractCall: null,
      contractId: null,
      topics: [],
      dataFormatted: "",
      depthTruncated: false,
      errorDetail: `Event #${sequenceIndex} has unsupported item shape.`,
    };
  }

  if (containsSecretSeed(xdrStr)) {
    throw new DiagnosticDecodeError("invalid_input", "Secret seeds are prohibited.");
  }
  if (xdrStr.length > MAX_EVENT_XDR_BYTES) {
    throw new DiagnosticDecodeError("too_large", "Event XDR exceeds byte cap.");
  }
  if (!xdrStr || xdrStr.length % 4 !== 0 || !BASE64_PATTERN.test(xdrStr)) {
    return {
      sequenceIndex,
      status: "malformed",
      eventType: "unknown",
      inSuccessfulContractCall: explicitSuccess,
      contractId: null,
      topics: [],
      dataFormatted: "",
      depthTruncated: false,
      errorDetail: `Event #${sequenceIndex} is not valid base64 XDR.`,
    };
  }

  let contractEvent: xdr.ContractEvent;
  let inSuccessfulContractCall: boolean | null = explicitSuccess;

  try {
    const diag = xdr.DiagnosticEvent.fromXDR(xdrStr, "base64");
    inSuccessfulContractCall = diag.inSuccessfulContractCall();
    contractEvent = diag.event();
  } catch {
    try {
      contractEvent = xdr.ContractEvent.fromXDR(xdrStr, "base64");
    } catch {
      return {
        sequenceIndex,
        status: "malformed",
        eventType: "unknown",
        inSuccessfulContractCall: explicitSuccess,
        contractId: null,
        topics: [],
        dataFormatted: "",
        depthTruncated: false,
        errorDetail: `Event #${sequenceIndex} failed DiagnosticEvent/ContractEvent XDR decode.`,
      };
    }
  }

  const rawType = contractEvent.type().name;
  const eventType: DecodedEventType =
    rawType === "contract" || rawType === "system" ? rawType : "diagnostic";

  const cidRaw = contractEvent.contractId();
  const contractId = cidRaw ? StrKey.encodeContract(Buffer.from(cidRaw)) : null;

  const v0 = contractEvent.body().v0();
  let depthTruncated = false;
  const topics = v0.topics().map((topic) => {
    const fmt = formatScValBounded(topic, maxDepth, 0);
    if (fmt.truncated) depthTruncated = true;
    return fmt.text;
  });
  const dataFmt = formatScValBounded(v0.data(), maxDepth, 0);
  if (dataFmt.truncated) depthTruncated = true;

  return {
    sequenceIndex,
    status: "decoded",
    eventType,
    inSuccessfulContractCall,
    contractId,
    topics,
    dataFormatted: dataFmt.text,
    depthTruncated,
  };
}

/** Parse and bound a Soroban diagnostic event bundle into ordered decoded items. */
export function decodeDiagnosticBundle(
  bundleText: string,
  maxDepth: number,
): DecodedDiagnosticBundle {
  const trimmed = bundleText.trim();
  let sourceKind: EvidenceSourceKind = "raw_xdr_list";
  let entries: unknown[];

  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      throw new DiagnosticDecodeError("malformed_data", "Bundle JSON is invalid.");
    }
    const extracted = extractRawListFromJson(parsed);
    sourceKind = extracted.sourceKind;
    entries = extracted.entries;
  } else {
    entries = trimmed
      .split(/[\r\n]+/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
  }

  if (entries.length === 0) {
    throw new DiagnosticDecodeError("empty_input", "No event XDR entries found.");
  }
  if (entries.length > MAX_EVENTS_PER_BUNDLE) {
    throw new DiagnosticDecodeError("too_large", "Event count exceeds limit.");
  }

  const items = entries.map((entry, idx) =>
    decodeOneEventXdr(entry, idx + 1, maxDepth),
  );

  if (items.every((item) => item.status === "malformed")) {
    throw new DiagnosticDecodeError(
      "malformed_data",
      "Every event entry failed XDR decoding.",
    );
  }

  return { sourceKind, items };
}
