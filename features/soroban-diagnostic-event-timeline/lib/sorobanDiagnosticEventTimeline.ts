import { err, ok, type Result } from "@/core/result/result";
import { decodeDiagnosticBundle } from "@/features/soroban-diagnostic-event-timeline/lib/diagnostic-decode";
import { mapDiagnosticTimelineError } from "@/features/soroban-diagnostic-event-timeline/lib/sorobanDiagnosticEventTimeline.errors";
import { classifyDiagnosticTimeline } from "@/features/soroban-diagnostic-event-timeline/lib/timeline-classification";
import type {
  DiagnosticTimelineErrorCode,
  DiagnosticTimelineSummary,
  ValidatedDiagnosticTimelineInput,
} from "@/features/soroban-diagnostic-event-timeline/types";

export function analyzeDiagnosticEventTimeline(
  input: ValidatedDiagnosticTimelineInput,
): Result<DiagnosticTimelineSummary, DiagnosticTimelineErrorCode> {
  try {
    const decoded = decodeDiagnosticBundle(input.bundleText, input.maxDepth);
    return ok(classifyDiagnosticTimeline(decoded));
  } catch (error) {
    return err(mapDiagnosticTimelineError(error));
  }
}
