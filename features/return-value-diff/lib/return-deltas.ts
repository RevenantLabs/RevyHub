import { formatTypedLabel, formatTypedValue } from "@/features/return-value-diff/lib/format";
import {
  canonicalTyped,
  sortedEntries,
  typeNameOf
} from "@/features/return-value-diff/lib/typed-values";
import type {
  CaptureStatus,
  DeltaStatus,
  NormalizedCapture,
  TypedValue,
  ValueDelta
} from "@/features/return-value-diff/types";

const EMPTY_COUNTS: Record<DeltaStatus, number> = {
  unchanged: 0,
  changed: 0,
  added: 0,
  removed: 0,
  type_changed: 0,
  unknown: 0
};

function leaf(
  path: string,
  status: DeltaStatus,
  before: TypedValue | null,
  after: TypedValue | null
): ValueDelta {
  return {
    path,
    status,
    before: before ? formatTypedValue(before) : null,
    after: after ? formatTypedValue(after) : null,
    beforeType: before ? typeNameOf(before) : null,
    afterType: after ? typeNameOf(after) : null,
    children: [],
    collapsed: status === "unchanged"
  };
}

function finish(node: ValueDelta): ValueDelta {
  const childCollapsed = node.children.every((child) => child.collapsed);
  return {
    ...node,
    collapsed: node.status === "unchanged" && childCollapsed
  };
}

function unknownNode(
  path: string,
  before: TypedValue | null,
  after: TypedValue | null
): ValueDelta {
  return {
    path,
    status: "unknown",
    before: before ? formatTypedLabel(before) : null,
    after: after ? formatTypedLabel(after) : null,
    beforeType: before ? typeNameOf(before) : null,
    afterType: after ? typeNameOf(after) : null,
    children: [],
    collapsed: false
  };
}

/**
 * Walk two typed trees. Map entries are matched by key identity, so a pure
 * reordering is not a difference. Vector elements stay positional.
 */
export function diffTypedValues(
  path: string,
  before: TypedValue | null,
  after: TypedValue | null
): ValueDelta {
  if (!before && !after) return leaf(path, "unchanged", before, after);
  if (!before && after) return leaf(path, "added", before, after);
  if (before && !after) return leaf(path, "removed", before, after);
  if (!before || !after) return leaf(path, "unknown", before, after);

  if (before.kind === "unsupported" || after.kind === "unsupported") {
    return unknownNode(path, before, after);
  }

  if (before.kind !== after.kind) {
    return leaf(path, "type_changed", before, after);
  }

  if (before.kind === "vec" && after.kind === "vec") {
    const length = Math.max(before.items.length, after.items.length);
    const children: ValueDelta[] = [];
    for (let index = 0; index < length; index += 1) {
      children.push(
        diffTypedValues(
          `${path}[${index}]`,
          before.items[index] ?? null,
          after.items[index] ?? null
        )
      );
    }
    const changed = children.some((child) => child.status !== "unchanged");
    return finish({
      path,
      status: changed ? "changed" : "unchanged",
      before: formatTypedValue(before),
      after: formatTypedValue(after),
      beforeType: "vec",
      afterType: "vec",
      children,
      collapsed: false
    });
  }

  if (before.kind === "map" && after.kind === "map") {
    const beforeMap = new Map(
      sortedEntries(before.entries).map((entry) => [canonicalTyped(entry.key), entry])
    );
    const afterMap = new Map(
      sortedEntries(after.entries).map((entry) => [canonicalTyped(entry.key), entry])
    );
    const keys = [...new Set([...beforeMap.keys(), ...afterMap.keys()])].sort();
    const children: ValueDelta[] = keys.map((key) => {
      const left = beforeMap.get(key);
      const right = afterMap.get(key);
      const label = left
        ? formatTypedLabel(left.key)
        : right
          ? formatTypedLabel(right.key)
          : key;
      return diffTypedValues(`${path}{${label}}`, left?.value ?? null, right?.value ?? null);
    });
    const changed = children.some((child) => child.status !== "unchanged");
    return finish({
      path,
      status: changed ? "changed" : "unchanged",
      before: formatTypedValue(before),
      after: formatTypedValue(after),
      beforeType: "map",
      afterType: "map",
      children,
      collapsed: false
    });
  }

  const same = canonicalTyped(before) === canonicalTyped(after);
  return leaf(path, same ? "unchanged" : "changed", before, after);
}

function statusDelta(path: string, before: NormalizedCapture, after: NormalizedCapture): ValueDelta {
  const describe = (capture: NormalizedCapture): { text: string; type: string } => {
    if (capture.status === "failed") {
      return { text: capture.error ? `failed: ${capture.error}` : "failed", type: "failed" };
    }
    if (capture.status === "empty") return { text: "void", type: "void" };
    if (capture.status === "incomplete" && !capture.value) {
      return { text: "incomplete", type: "incomplete" };
    }
    return {
      text: capture.value ? formatTypedLabel(capture.value) : capture.status,
      type: capture.value ? typeNameOf(capture.value) : capture.status
    };
  };

  const left = describe(before);
  const right = describe(after);
  const sameStatus = before.status === after.status;
  const sameText = left.text === right.text;
  const status: DeltaStatus = sameStatus && sameText ? "unchanged" : "changed";

  return {
    path,
    status,
    before: left.text,
    after: right.text,
    beforeType: left.type,
    afterType: right.type,
    children: [],
    collapsed: status === "unchanged"
  };
}

export function countDeltas(node: ValueDelta, into = { ...EMPTY_COUNTS }): Record<DeltaStatus, number> {
  into[node.status] += 1;
  for (const child of node.children) countDeltas(child, into);
  return into;
}

export function hasUnknown(node: ValueDelta): boolean {
  if (node.status === "unknown") return true;
  return node.children.some(hasUnknown);
}

/**
 * Compare two normalized captures.
 *
 * A failed simulation is never treated as an empty return: `failed` and `void`
 * are different outcomes even when neither carries a payload.
 */
export function diffCaptures(before: NormalizedCapture, after: NormalizedCapture): ValueDelta {
  const incompleteSide =
    before.status === "incomplete" || after.status === "incomplete";

  if (incompleteSide && (!before.value || !after.value) && before.status !== "failed" && after.status !== "failed") {
    if (before.status === "empty" || after.status === "empty") {
      return unknownNode("$", before.value, after.value);
    }
    if (!before.value || !after.value) {
      return unknownNode("$", before.value, after.value);
    }
  }

  if (before.status === "failed" || after.status === "failed") {
    return statusDelta("$", before, after);
  }

  if (before.status === "empty" && after.status === "empty") {
    return leaf("$", "unchanged", { kind: "void" }, { kind: "void" });
  }

  if (before.status === "empty" || after.status === "empty") {
    return diffTypedValues(
      "$",
      before.status === "empty" ? { kind: "void" } : before.value,
      after.status === "empty" ? { kind: "void" } : after.value
    );
  }

  if (!before.value || !after.value) {
    return unknownNode("$", before.value, after.value);
  }

  return diffTypedValues("$", before.value, after.value);
}

export function isFailedVsEmpty(before: CaptureStatus, after: CaptureStatus): boolean {
  return (
    (before === "failed" && after === "empty") || (before === "empty" && after === "failed")
  );
}
