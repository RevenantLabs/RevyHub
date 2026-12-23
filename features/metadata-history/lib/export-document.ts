import { err, ok, type Result } from "@/core/result/result";
import { MAX_EXPORT_CHARS, MAX_EXPORTS } from "@/features/metadata-history/lib/input-limits";
import { issuerStartsWithSecretPrefix } from "@/features/metadata-history/lib/secret-scan";
import { issue } from "@/features/metadata-history/lib/validation-refs";
import type {
  MetadataHistoryErrorCode,
  MetadataHistoryErrorDetail,
  MetadataHistoryInput
} from "@/features/metadata-history/types";

const ASSET_CODE = /^[A-Za-z0-9]{1,12}$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}(?:[Tt ][\d:.+-Z]+)?$/;

type ParseResult = Result<MetadataHistoryInput, MetadataHistoryErrorCode, MetadataHistoryErrorDetail>;

function fail(
  code: MetadataHistoryErrorCode,
  path: string,
  extras: { line?: number; field?: string } = {}
): ParseResult {
  return err(code, { issues: [issue(code, path, extras)] });
}

/**
 * Parses the dated-export JSON envelope. TOML bodies are not decoded here.
 */
export function parseExportDocument(raw: string): ParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return fail("invalid_json", "$");
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return fail("invalid_document", "$");
  }

  const document = parsed as Record<string, unknown>;

  if (typeof document.code !== "string" || document.code.trim() === "") {
    return fail("missing_code", "code", { field: "code" });
  }
  const code = document.code.trim();
  if (!ASSET_CODE.test(code)) {
    return fail("invalid_code", "code", { field: "code" });
  }

  if (typeof document.issuer !== "string" || document.issuer.replace(/\s+/g, "") === "") {
    return fail("missing_issuer", "issuer", { field: "issuer" });
  }
  const issuer = document.issuer.replace(/\s+/g, "");
  if (issuerStartsWithSecretPrefix(issuer)) {
    return fail("secret_rejected", "issuer", { field: "issuer" });
  }

  if (!Array.isArray(document.exports)) {
    return fail("missing_exports", "exports", { field: "exports" });
  }
  if (document.exports.length === 0) {
    return fail("missing_exports", "exports", { field: "exports" });
  }
  if (document.exports.length > MAX_EXPORTS) {
    return fail("too_many_exports", "exports", { field: "exports" });
  }

  const seenDates = new Set<string>();
  const exports: MetadataHistoryInput["exports"] = [];

  for (let index = 0; index < document.exports.length; index += 1) {
    const path = `exports[${index}]`;
    const entry = document.exports[index];
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      return fail("invalid_export", path);
    }
    const record = entry as Record<string, unknown>;
    if (typeof record.exportedAt !== "string" || !ISO_DATE.test(record.exportedAt.trim())) {
      return fail("invalid_date", `${path}.exportedAt`, { field: "exportedAt" });
    }
    const exportedAt = record.exportedAt.trim();
    if (Number.isNaN(Date.parse(exportedAt))) {
      return fail("invalid_date", `${path}.exportedAt`, { field: "exportedAt" });
    }
    if (seenDates.has(exportedAt)) {
      return fail("duplicate_export_date", `${path}.exportedAt`, { field: "exportedAt" });
    }
    seenDates.add(exportedAt);

    if (typeof record.toml !== "string") {
      return fail("invalid_export", `${path}.toml`, { field: "toml" });
    }
    if (record.toml.length > MAX_EXPORT_CHARS) {
      return fail("export_too_large", `${path}.toml`, { field: "toml" });
    }

    const annotation = typeof record.annotation === "string" ? record.annotation : undefined;
    exports.push({ exportedAt, toml: record.toml, annotation });
  }

  return ok({
    code,
    issuer,
    exports,
    annotation: typeof document.annotation === "string" ? document.annotation : undefined,
    expectedOutput: typeof document.expectedOutput === "string" ? document.expectedOutput : undefined
  });
}
