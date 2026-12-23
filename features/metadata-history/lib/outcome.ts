import type {
  IncompleteReason,
  NormalizedSnapshot,
  ResultKind
} from "@/features/metadata-history/types";
import type { FieldRevision } from "@/features/metadata-history/types";

export function collectIncompleteReasons(snapshots: NormalizedSnapshot[]): IncompleteReason[] {
  const reasons = new Set<IncompleteReason>();
  if (snapshots.length < 2) reasons.add("single_export");

  for (const snapshot of snapshots) {
    if (snapshot.match.kind === "absent") reasons.add("asset_absent");
    if (snapshot.match.kind === "ambiguous") reasons.add("ambiguous_duplicate");
    if (snapshot.exclusions.some((item) => item.reason === "missing_identity")) {
      reasons.add("missing_identity_fields");
    }
  }

  return [...reasons];
}

/**
 * Distinguishes a clean empty timeline from incomplete evidence.
 *
 * Incomplete evidence wins when a later comparison cannot be asserted.
 * An empty result means every snapshot matched uniquely and no tracked
 * field changed.
 */
export function classifyResultKind(
  snapshots: NormalizedSnapshot[],
  revisions: FieldRevision[],
  incompleteReasons: IncompleteReason[]
): ResultKind {
  if (incompleteReasons.length > 0) return "incomplete";
  const changed = revisions.some((revision) => revision.kind !== "unchanged");
  if (!changed) return "empty";
  if (snapshots.every((snapshot) => snapshot.match.kind === "absent")) return "empty";
  return "changes";
}
