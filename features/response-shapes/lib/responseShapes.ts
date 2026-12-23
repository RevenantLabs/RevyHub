import { isErr, type Result } from "@/core/result/result";
import { compareResponseShapes } from "@/features/response-shapes/lib/shape-comparison";
import { sampleResponseShapes } from "@/features/response-shapes/lib/shape-sampling";
import { parseResponseShapesInput } from "@/features/response-shapes/schema";
import type {
  ComparisonReport,
  RawResponseShapesInput,
  ResponseShapesErrorCode,
  ResponseShapesErrorDetail
} from "@/features/response-shapes/types";

/**
 * Parses, samples and compares two sets of Horizon JSON responses.
 *
 * Expected failures stay values. The report never claims a guaranteed
 * breaking change.
 */
export function buildResponseShapesReport(
  raw: RawResponseShapesInput
): Result<ComparisonReport, ResponseShapesErrorCode, ResponseShapesErrorDetail> {
  const parsed = parseResponseShapesInput(raw);
  if (isErr(parsed)) return parsed;
  const sampling = sampleResponseShapes(parsed.value);
  return { ok: true, value: compareResponseShapes(sampling) };
}
