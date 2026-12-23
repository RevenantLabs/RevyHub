import { isPresent, sameFieldValue } from "@/features/metadata-history/lib/field-presence";
import {
  TRACKED_FIELDS,
  type FieldRevision,
  type FieldValue,
  type NormalizedSnapshot,
  type RevisionKind,
  type TrackedField
} from "@/features/metadata-history/types";

function uniqueDeclaration(snapshot: NormalizedSnapshot) {
  return snapshot.match.kind === "unique" ? snapshot.match.declarations[0] : null;
}

function classifyChange(
  previous: FieldValue,
  next: FieldValue,
  sawPresentBefore: boolean
): RevisionKind {
  if (sameFieldValue(previous, next)) return "unchanged";
  if (
    isPresent(next) &&
    (previous.presence === "missing" || previous.presence === "empty") &&
    sawPresentBefore
  ) {
    return "restored";
  }
  if (previous.presence === "present" && next.presence === "missing") return "removed";
  if (previous.presence === "present" && next.presence === "empty") return "emptied";
  if ((previous.presence === "missing" || previous.presence === "empty") && next.presence === "present") {
    return previous.presence === "empty" ? "filled" : "added";
  }
  if (previous.presence === "missing" && next.presence === "empty") return "emptied";
  if (previous.presence === "empty" && next.presence === "missing") return "removed";
  if (previous.presence === "present" && next.presence === "present") return "updated";
  return "updated";
}

/**
 * Builds field-level revisions from consecutive unique matches.
 *
 * Image and description strings are compared as pasted text. URLs are never
 * fetched, and a `status` value is never treated as issuer verification.
 */
export function buildFieldRevisions(snapshots: NormalizedSnapshot[]): FieldRevision[] {
  const revisions: FieldRevision[] = [];
  const seenPresent: Record<TrackedField, boolean> = {
    name: false,
    desc: false,
    image: false,
    status: false
  };

  for (let index = 0; index < snapshots.length; index += 1) {
    const current = snapshots[index];
    const currentDecl = uniqueDeclaration(current);

    if (index > 0) {
      const previous = snapshots[index - 1];
      const previousDecl = uniqueDeclaration(previous);

      for (const field of TRACKED_FIELDS) {
        if (!previousDecl || !currentDecl) {
          revisions.push({
            id: `${previous.id}->${current.id}:${field}`,
            field,
            fromSnapshotId: previous.id,
            toSnapshotId: current.id,
            kind: "incomparable",
            previous: previousDecl ? previousDecl.fields[field] : null,
            next: currentDecl ? currentDecl.fields[field] : null,
            fromDeclarationIndex: previousDecl?.declarationIndex ?? null,
            toDeclarationIndex: currentDecl?.declarationIndex ?? null
          });
          continue;
        }

        revisions.push({
          id: `${previous.id}->${current.id}:${field}`,
          field,
          fromSnapshotId: previous.id,
          toSnapshotId: current.id,
          kind: classifyChange(
            previousDecl.fields[field],
            currentDecl.fields[field],
            seenPresent[field]
          ),
          previous: previousDecl.fields[field],
          next: currentDecl.fields[field],
          fromDeclarationIndex: previousDecl.declarationIndex,
          toDeclarationIndex: currentDecl.declarationIndex
        });
      }
    }

    if (currentDecl) {
      for (const field of TRACKED_FIELDS) {
        if (isPresent(currentDecl.fields[field])) seenPresent[field] = true;
      }
    }
  }

  return revisions;
}
