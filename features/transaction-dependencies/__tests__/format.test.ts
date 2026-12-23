import { describe, expect, it } from "vitest";
import { copy } from "@/features/transaction-dependencies/copy";
import {
  formatAccount,
  formatAssetLabel,
  formatKind,
  formatOperationType,
  formatSource
} from "@/features/transaction-dependencies/lib/format";
import { issuerAccount, payeeAccount } from "@/features/transaction-dependencies/fixtures/transactionDependencies.fixture";

describe("format helpers", () => {
  it("labels native and issued assets without dropping the issuer", () => {
    expect(formatAssetLabel({ key: "native", code: "XLM", issuer: null, isNative: true })).toBe(
      copy.assetNative
    );
    expect(
      formatAssetLabel({
        key: `USDC:${issuerAccount}`,
        code: "USDC",
        issuer: issuerAccount,
        isNative: false
      })
    ).toContain("USDC");
  });

  it("truncates accounts and names sources and outcomes", () => {
    expect(formatAccount(payeeAccount)).toContain("...");
    expect(formatOperationType("changeTrust")).toBe(copy.typeChangeTrust);
    expect(formatKind("cycle")).toBe(copy.kindCycle);
    expect(formatSource({ kind: "sample" })).toBe(copy.sourceSample);
  });
});
