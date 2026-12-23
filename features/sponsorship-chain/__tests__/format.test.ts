import { describe, expect, it } from "vitest";
import { formatLocation, operationLabel } from "@/features/sponsorship-chain/lib/format";
describe("location formatting", () => {
  it("names field and one-based row", () => {
    expect(formatLocation({ code: "invalid_account", field: "source", row: 2 })).toBe("Operation 2, source");
    expect(operationLabel(0)).toBe("Operation 1");
  });
});
