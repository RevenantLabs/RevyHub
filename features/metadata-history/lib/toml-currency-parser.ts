import { err, ok, type Result } from "@/core/result/result";
import { presenceOf } from "@/features/metadata-history/lib/field-presence";
import { MAX_DECLARATIONS } from "@/features/metadata-history/lib/input-limits";
import { issue } from "@/features/metadata-history/lib/validation-refs";
import type {
  CurrencyDeclaration,
  MetadataHistoryErrorCode,
  MetadataHistoryErrorDetail,
  TrackedField
} from "@/features/metadata-history/types";
import { TRACKED_FIELDS } from "@/features/metadata-history/types";

const IDENTITY_KEYS = new Set(["code", "issuer"]);
const CURRENCY_HEADER = /^\s*\[\[CURRENCIES\]\]\s*(?:#.*)?$/i;
const TABLE_HEADER = /^\s*\[{1,2}[^\]\r\n]+\]{1,2}\s*(?:#.*)?$/;

export interface ParsedToml {
  declarations: CurrencyDeclaration[];
}

/**
 * Reads `[[CURRENCIES]]` tables without fetching image or issuer URLs.
 *
 * Missing keys stay missing. Empty quoted strings stay empty. Duplicate
 * tables are kept as separate declarations rather than collapsed.
 */
export function parseCurrencyToml(
  toml: string,
  snapshotId: string,
  path: string
): Result<ParsedToml, MetadataHistoryErrorCode, MetadataHistoryErrorDetail> {
  const lines = toml.split(/\r?\n/);
  const declarations: CurrencyDeclaration[] = [];
  let current: { headerLine: number; fields: Record<string, string> } | null = null;
  let inCurrencies = false;

  const flush = (): Result<ParsedToml, MetadataHistoryErrorCode, MetadataHistoryErrorDetail> | null => {
    if (!current) return null;
    if (declarations.length >= MAX_DECLARATIONS) {
      return err("too_many_declarations", {
        issues: [issue("too_many_declarations", path, { line: current.headerLine })]
      });
    }
    declarations.push(toDeclaration(snapshotId, declarations.length, current.headerLine, current.fields));
    current = null;
    return null;
  };

  for (let index = 0; index < lines.length; index += 1) {
    const lineNumber = index + 1;
    const raw = lines[index];
    const stripped = raw.trim();
    if (!stripped || stripped.startsWith("#")) continue;

    if (CURRENCY_HEADER.test(raw)) {
      const flushed = flush();
      if (flushed) return flushed;
      inCurrencies = true;
      current = { headerLine: lineNumber, fields: {} };
      continue;
    }

    if (TABLE_HEADER.test(raw)) {
      const flushed = flush();
      if (flushed) return flushed;
      inCurrencies = false;
      continue;
    }

    if (!inCurrencies || !current) continue;

    const equals = stripped.indexOf("=");
    if (equals === -1) {
      return err("malformed_toml", {
        issues: [issue("malformed_toml", path, { line: lineNumber })]
      });
    }

    const key = stripped.slice(0, equals).trim().toLowerCase();
    const parsed = parseTomlString(stripped.slice(equals + 1).trim());
    if (parsed === null) {
      return err("malformed_toml", {
        issues: [issue("malformed_toml", path, { line: lineNumber, field: key })]
      });
    }

    if (IDENTITY_KEYS.has(key) || TRACKED_FIELDS.includes(key as TrackedField)) {
      current.fields[key] = parsed;
    }
  }

  const flushed = flush();
  if (flushed) return flushed;

  return ok({ declarations });
}

function toDeclaration(
  snapshotId: string,
  declarationIndex: number,
  headerLine: number,
  fields: Record<string, string>
): CurrencyDeclaration {
  return {
    snapshotId,
    declarationIndex,
    headerLine,
    code: presenceOf(fields, "code"),
    issuer: presenceOf(fields, "issuer"),
    fields: {
      name: presenceOf(fields, "name"),
      desc: presenceOf(fields, "desc"),
      image: presenceOf(fields, "image"),
      status: presenceOf(fields, "status")
    }
  };
}

function parseTomlString(raw: string): string | null {
  const doubleQuoted = raw.match(/^"((?:\\.|[^"\\])*)"\s*(?:#.*)?$/);
  if (doubleQuoted) {
    try {
      return JSON.parse(`"${doubleQuoted[1]}"`) as string;
    } catch {
      return null;
    }
  }

  const singleQuoted = raw.match(/^'([^']*)'\s*(?:#.*)?$/);
  if (singleQuoted) return singleQuoted[1];

  const bare = raw.match(/^([^"'\s#]+)\s*(?:#.*)?$/);
  if (bare) return bare[1];

  return null;
}
