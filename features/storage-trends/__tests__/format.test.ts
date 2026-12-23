import { describe, expect, it } from "vitest";
import {
  anchorId,
  formatByteSize,
  formatExactInteger,
  formatSignedBytes,
  formatStroops
} from "@/features/storage-trends/lib/format";

describe("format helpers", () => {
  it("groups exact integers without floating point", () => {
    expect(formatExactInteger("1048576")).toBe("1,048,576");
    expect(formatByteSize("1")).toBe("1 byte");
    expect(formatByteSize("80")).toBe("80 bytes");
    expect(formatSignedBytes("12")).toBe("+12 bytes");
    expect(formatSignedBytes("-4")).toBe("-4 bytes");
    expect(formatSignedBytes(null)).toBe("—");
    expect(formatStroops("240")).toBe("240 stroops");
  });

  it("builds a safe anchor from a JSON path", () => {
    expect(anchorId("snapshots[0].pages[0].entries[1]")).toBe(
      "src-snapshots-0-pages-0-entries-1"
    );
  });
});
