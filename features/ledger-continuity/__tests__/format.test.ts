import { expect, it } from "vitest";
import { formatGap, formatRange } from "@/features/ledger-continuity/lib/format";
it("formats singleton and inclusive spans", () => { expect(formatGap("2", "2")).toBe("2"); expect(formatRange("2", "4")).toBe("2–4"); });
