import { err, ok, type Result } from "@/core/result/result";
import { jsonErrorLine, stripJsonComments } from "@/features/return-value-diff/lib/json-document";
import { MAX_ERROR_CHARS } from "@/features/return-value-diff/lib/limits";
import {
  countDeltas,
  diffCaptures,
  hasUnknown,
  isFailedVsEmpty
} from "@/features/return-value-diff/lib/return-deltas";
import { toReturnValueDiffError } from "@/features/return-value-diff/lib/returnValueDiff.errors";
import {
  collectUnsupported,
  decodeScValJson,
  decodeScValXdr,
  looksLikeScValJson,
  type DecodeContext
} from "@/features/return-value-diff/lib/typed-values";
import type {
  BoundedCaptureText,
  CaptureSide,
  Exclusion,
  NormalizedCapture,
  ReturnValueDiffErrorCode,
  ReturnValueDiffErrorDetail,
  ReturnValueReport,
  TypedValue
} from "@/features/return-value-diff/types";

type CompareResult = Result<
  ReturnValueReport,
  ReturnValueDiffErrorCode,
  ReturnValueDiffErrorDetail
>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function boundedErrorText(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const text = raw.replace(/[\u0000-\u001f\u007f]/g, " ").trim();
  if (!text) return null;
  return text.length > MAX_ERROR_CHARS ? `${text.slice(0, MAX_ERROR_CHARS)}…` : text;
}

function decodeRetval(
  raw: unknown,
  ctx: DecodeContext,
  path: string
): Result<TypedValue, ReturnValueDiffErrorCode, ReturnValueDiffErrorDetail> {
  if (raw === null) return ok({ kind: "void" });
  if (typeof raw === "string") return decodeScValXdr(raw, ctx, path);
  return decodeScValJson(raw, ctx, path, 0);
}

function captureFromValue(
  side: CaptureSide,
  value: TypedValue,
  exclusions: Exclusion[]
): NormalizedCapture {
  collectUnsupported(value, "$", exclusions);
  if (value.kind === "void") {
    return { side, status: "empty", error: null, value, exclusions };
  }
  if (exclusions.length) {
    return { side, status: "incomplete", error: null, value, exclusions };
  }
  return { side, status: "value", error: null, value, exclusions };
}

function parseDocument(
  text: string,
  side: CaptureSide
): Result<unknown, ReturnValueDiffErrorCode, ReturnValueDiffErrorDetail> {
  const stripped = stripJsonComments(text).trim();
  if (!stripped.startsWith("{") && !stripped.startsWith("[") && !stripped.startsWith('"')) {
    return ok(stripped);
  }
  try {
    return ok(JSON.parse(stripped) as unknown);
  } catch (error) {
    return err("invalid_json", { field: side, line: jsonErrorLine(stripped, error) });
  }
}

/**
 * Normalize one pasted capture into a typed outcome.
 *
 * A host error is a failed simulation. A successful `scvVoid` (or a null
 * retval) is an empty return. A missing retval is incomplete evidence, not
 * an empty result.
 */
export function normalizeCapture(
  text: string,
  side: CaptureSide
): Result<NormalizedCapture, ReturnValueDiffErrorCode, ReturnValueDiffErrorDetail> {
  const parsed = parseDocument(text, side);
  if (!parsed.ok) return parsed;

  const ctx: DecodeContext = { field: side, exclusions: [] };
  const document = parsed.value;

  if (typeof document === "string") {
    const decoded = decodeScValXdr(document, ctx, "$");
    if (!decoded.ok) return decoded;
    return ok(captureFromValue(side, decoded.value, ctx.exclusions));
  }

  if (!isRecord(document)) {
    return err("invalid_capture", { field: side, path: "$" });
  }

  if (looksLikeScValJson(document)) {
    const decoded = decodeScValJson(document, ctx, "$", 0);
    if (!decoded.ok) return decoded;
    return ok(captureFromValue(side, decoded.value, ctx.exclusions));
  }

  const statusRaw = typeof document.status === "string" ? document.status.trim().toLowerCase() : "";
  const errorText = boundedErrorText(document.error);
  const hasResults = Array.isArray(document.results);
  const hasRetval = "retval" in document;

  if (statusRaw === "failed" || statusRaw === "error" || (errorText && !hasRetval && !hasResults)) {
    if (hasRetval && document.retval != null) {
      return err("invalid_capture", { field: side, path: "retval" });
    }
    return ok({
      side,
      status: "failed",
      error: errorText,
      value: null,
      exclusions: []
    });
  }

  if (hasResults) {
    const results = document.results as unknown[];
    if (results.length === 0) {
      const exclusions: Exclusion[] = [{ path: "results", reason: "missing_retval" }];
      return ok({ side, status: "incomplete", error: null, value: null, exclusions });
    }
    if (results.length > 1) {
      return err("invalid_capture", { field: side, path: "results" });
    }
    const first = results[0];
    if (!isRecord(first) || typeof first.xdr !== "string") {
      const exclusions: Exclusion[] = [{ path: "results[0].xdr", reason: "missing_retval" }];
      return ok({ side, status: "incomplete", error: null, value: null, exclusions });
    }
    const decoded = decodeScValXdr(first.xdr, ctx, "$");
    if (!decoded.ok) {
      return err(decoded.code, { ...decoded.detail, field: side, path: decoded.detail?.path ?? "results[0].xdr" });
    }
    return ok(captureFromValue(side, decoded.value, ctx.exclusions));
  }

  if (statusRaw && statusRaw !== "success") {
    return err("invalid_capture", { field: side, path: "status" });
  }

  if (!hasRetval) {
    if (statusRaw === "success" || Object.keys(document).length === 0) {
      const exclusions: Exclusion[] = [{ path: "retval", reason: "missing_retval" }];
      return ok({ side, status: "incomplete", error: null, value: null, exclusions });
    }
    return err("invalid_capture", { field: side, path: "$" });
  }

  if (document.retval === undefined) {
    const exclusions: Exclusion[] = [{ path: "retval", reason: "missing_retval" }];
    return ok({ side, status: "incomplete", error: null, value: null, exclusions });
  }

  const decoded = decodeRetval(document.retval, ctx, "retval");
  if (!decoded.ok) return decoded;
  return ok(captureFromValue(side, decoded.value, ctx.exclusions));
}

/** Compare two bounded pastes. Never throws for expected failures. */
export function compareReturnValues(input: BoundedCaptureText): CompareResult {
  try {
    const before = normalizeCapture(input.before, "before");
    if (!before.ok) return before;
    const after = normalizeCapture(input.after, "after");
    if (!after.ok) return after;

    const root = diffCaptures(before.value, after.value);
    const counts = countDeltas(root);
    const incomplete =
      before.value.status === "incomplete" ||
      after.value.status === "incomplete" ||
      hasUnknown(root);
    const emptyResult = before.value.status === "empty" && after.value.status === "empty";
    const identical = !incomplete && root.status === "unchanged" && root.collapsed;

    return ok({
      before: before.value,
      after: after.value,
      root,
      counts,
      identical,
      emptyResult,
      incomplete,
      failedVsEmpty: isFailedVsEmpty(before.value.status, after.value.status)
    });
  } catch (error) {
    const mapped = toReturnValueDiffError(error, "before");
    return err(mapped.code, mapped.detail);
  }
}

export function runReturnValueDiff(input: BoundedCaptureText): CompareResult {
  return compareReturnValues(input);
}
