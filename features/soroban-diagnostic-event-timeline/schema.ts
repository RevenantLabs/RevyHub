import { err, ok, type Result } from "@/core/result/result";
import type {
  DiagnosticTimelineErrorCode,
  RawDiagnosticTimelineInput,
  ValidatedDiagnosticTimelineInput,
} from "@/features/soroban-diagnostic-event-timeline/types";

export const MAX_BUNDLE_TEXT_LENGTH = 131_072;
export const MAX_EVENTS_PER_BUNDLE = 200;
export const MAX_EVENT_XDR_BYTES = 16_384;
export const MIN_SCVAL_DEPTH = 1;
export const MAX_SCVAL_DEPTH = 12;

const SECRET_SEED_PATTERN = /\bS[A-Z2-7]{55}\b/;

export function containsSecretSeed(text: string): boolean {
  return SECRET_SEED_PATTERN.test(text);
}

export function parseDiagnosticTimelineInput(
  raw: RawDiagnosticTimelineInput,
): Result<ValidatedDiagnosticTimelineInput, DiagnosticTimelineErrorCode> {
  const bundleText = raw.bundleText.trim();
  const depthRaw = raw.maxDepth.trim();

  if (!bundleText || !depthRaw) {
    return err("empty_input");
  }

  if (containsSecretSeed(bundleText) || containsSecretSeed(depthRaw)) {
    return err("invalid_input");
  }

  if (bundleText.length > MAX_BUNDLE_TEXT_LENGTH) {
    return err("too_large");
  }

  if (!/^\d+$/.test(depthRaw)) {
    return err("invalid_input");
  }
  const maxDepth = Number.parseInt(depthRaw, 10);
  if (maxDepth < MIN_SCVAL_DEPTH || maxDepth > MAX_SCVAL_DEPTH) {
    return err("invalid_input");
  }

  return ok({ bundleText, maxDepth });
}
