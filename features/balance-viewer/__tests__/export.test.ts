import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createBalanceSnapshot,
  getExportFilename
} from "@/features/balance-viewer/lib/export";
import type { DisplayBalance } from "@/features/balance-viewer/types";

const balances: DisplayBalance[] = [
  { kind: "native", assetCode: "XLM", balance: "10000.0000000" },
  { kind: "credit", assetCode: "USDC", issuer: "GBFLARKISSUER123456789", balance: "500.0000000" }
];

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-07-28T12:00:00Z"));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("getExportFilename", () => {
  it("names the network, the first 8 characters of the key and the date", () => {
    expect(getExportFilename("testnet", "GBFLARKARBITRARYKEY1234567890")).toBe(
      "revyhubx-balances-testnet-GBFLARKA-2026-07-28.json"
    );
    expect(getExportFilename("mainnet", "GA1234567890ABCDEF")).toBe(
      "revyhubx-balances-mainnet-GA123456-2026-07-28.json"
    );
  });
});

describe("createBalanceSnapshot", () => {
  it("contains only the network, public key, time and balances", async () => {
    const blob = createBalanceSnapshot("mainnet", "GA1234567890ABCDEF", balances);

    expect(blob.type).toBe("application/json");
    expect(JSON.parse(await blob.text())).toEqual({
      network: "mainnet",
      publicKey: "GA1234567890ABCDEF",
      exportedAt: "2026-07-28T12:00:00.000Z",
      balances
    });
  });
});
