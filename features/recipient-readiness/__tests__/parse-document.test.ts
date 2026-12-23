import { describe, expect, it } from "vitest";
import { parseDocument } from "@/features/recipient-readiness/lib/parse-document";
import { alice, issuer } from "@/features/recipient-readiness/fixtures/accounts.fixture";

describe("parseDocument", () => {
  it("rejects malformed JSON", () => {
    const result = parseDocument("{");
    expect(result).toMatchObject({ ok: false, code: "invalid_json" });
  });

  it("rejects native XLM", () => {
    const result = parseDocument(
      JSON.stringify({
        asset: { code: "XLM", issuer },
        payments: [],
        snapshots: []
      })
    );
    expect(result).toMatchObject({ ok: false, code: "native_asset_unsupported" });
  });

  it("accepts Horizon-style snapshot field names", () => {
    const result = parseDocument(
      JSON.stringify({
        asset: { asset_code: "CREDIT", asset_issuer: issuer },
        payments: [{ destination: alice, amount: "1" }],
        snapshots: [
          {
            account_id: alice,
            balances: [
              {
                asset_code: "CREDIT",
                asset_issuer: issuer,
                balance: "0",
                limit: "10",
                buying_liabilities: "0",
                selling_liabilities: "0",
                is_authorized: true
              }
            ]
          }
        ]
      })
    );
    expect(result.ok).toBe(true);
  });
});
