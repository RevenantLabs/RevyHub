import { describe, expect, it } from "vitest";
import {
  MAX_BUNDLE_TEXT_LENGTH,
  parseDiagnosticTimelineInput,
} from "@/features/soroban-diagnostic-event-timeline/schema";
import { syntheticSecretSeed } from "@/features/soroban-diagnostic-event-timeline/fixtures/boundary.fixture";
import { normalGetTransactionBundle } from "@/features/soroban-diagnostic-event-timeline/fixtures/normal.fixture";

describe("soroban-diagnostic-event-timeline schema", () => {
  it("accepts bounded valid bundle and depth cap", () => {
    const res = parseDiagnosticTimelineInput({
      bundleText: normalGetTransactionBundle,
      maxDepth: "6",
    });
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.value.maxDepth).toBe(6);
  });

  it("rejects empty, out-of-range depth, secret seed, and oversized bundles", () => {
    expect(
      parseDiagnosticTimelineInput({ bundleText: "", maxDepth: "6" }),
    ).toMatchObject({ ok: false, code: "empty_input" });

    expect(
      parseDiagnosticTimelineInput({
        bundleText: normalGetTransactionBundle,
        maxDepth: "99",
      }),
    ).toMatchObject({ ok: false, code: "invalid_input" });

    expect(
      parseDiagnosticTimelineInput({
        bundleText: syntheticSecretSeed,
        maxDepth: "6",
      }),
    ).toMatchObject({ ok: false, code: "invalid_input" });

    expect(
      parseDiagnosticTimelineInput({
        bundleText: "A".repeat(MAX_BUNDLE_TEXT_LENGTH + 1),
        maxDepth: "6",
      }),
    ).toMatchObject({ ok: false, code: "too_large" });
  });
});
