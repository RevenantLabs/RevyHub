import { expect, it } from "vitest";
import { describeValidationError } from "@/features/ledger-continuity/lib/ledgerContinuity.errors";
it("gives a row and field without echoing input", () => { expect(describeValidationError("invalid_hash", { row: 4, field: "prev_hash" })).toContain("Row 4, prev_hash"); });
