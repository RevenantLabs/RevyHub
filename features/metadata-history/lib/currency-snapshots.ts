import type {
  CurrencyDeclaration,
  MatchKind,
  NormalizedSnapshot,
  SnapshotExclusion,
  SnapshotMatch
} from "@/features/metadata-history/types";

function identityText(value: CurrencyDeclaration["code"]): string | null {
  if (value.presence === "missing") return null;
  return value.value;
}

function matchesTarget(declaration: CurrencyDeclaration, code: string, issuer: string): boolean {
  return declaration.code.presence === "present" &&
    declaration.issuer.presence === "present" &&
    declaration.code.value === code &&
    declaration.issuer.value === issuer;
}

function exclusionReason(
  declaration: CurrencyDeclaration,
  code: string,
  issuer: string
): SnapshotExclusion["reason"] | null {
  if (declaration.code.presence !== "present" || declaration.issuer.presence !== "present") {
    return "missing_identity";
  }
  if (declaration.code.value !== code) return "code_mismatch";
  if (declaration.issuer.value !== issuer) return "issuer_mismatch";
  return null;
}

/**
 * Matches one asset by exact code and issuer.
 *
 * Duplicate declarations stay as separate matches. Other currencies become
 * exclusions rather than silent drops.
 */
export function matchSnapshot(
  snapshotId: string,
  exportedAt: string,
  declarations: CurrencyDeclaration[],
  code: string,
  issuer: string
): NormalizedSnapshot {
  const matched: CurrencyDeclaration[] = [];
  const exclusions: SnapshotExclusion[] = [];

  for (const declaration of declarations) {
    if (matchesTarget(declaration, code, issuer)) {
      matched.push(declaration);
      continue;
    }
    const reason = exclusionReason(declaration, code, issuer);
    if (!reason) continue;
    exclusions.push({
      declarationIndex: declaration.declarationIndex,
      headerLine: declaration.headerLine,
      reason,
      code: identityText(declaration.code),
      issuer: identityText(declaration.issuer)
    });
  }

  let kind: MatchKind = "absent";
  if (matched.length === 1) kind = "unique";
  if (matched.length > 1) kind = "ambiguous";

  const match: SnapshotMatch = { kind, declarations: matched };
  return { id: snapshotId, exportedAt, declarations, match, exclusions };
}

export function buildCurrencySnapshots(
  parsed: Array<{ id: string; exportedAt: string; declarations: CurrencyDeclaration[] }>,
  code: string,
  issuer: string
): NormalizedSnapshot[] {
  return parsed
    .slice()
    .sort((left, right) => left.exportedAt.localeCompare(right.exportedAt))
    .map((entry) => matchSnapshot(entry.id, entry.exportedAt, entry.declarations, code, issuer));
}
