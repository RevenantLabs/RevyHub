import { describe, expect, it } from "vitest";
import { joinConfirmations } from "@/features/settlement-delay/lib/confirmation-join";
import {
  documentJson,
  duplicateConfirmationDocument,
  hashCase,
  hashOrdinary,
  hashRetry,
  networkMismatchDocument,
  parseOrThrow,
  retryJson
} from "@/features/settlement-delay/fixtures/settlementDelay.fixture";

describe("joinConfirmations", () => {
  it("keeps retry timestamps and attaches a single confirmation", () => {
    const payments = joinConfirmations(parseOrThrow(retryJson));

    expect(payments).toHaveLength(1);
    expect(payments[0].hash).toBe(hashRetry);
    expect(payments[0].submissions.map((row) => row.submittedAt)).toEqual(["1000", "2500"]);
    expect(payments[0].confirmation?.confirmedAt).toBe("4000");
    expect(payments[0].firstAttemptDelayMs).toBe("3000");
    expect(payments[0].lastAttemptDelayMs).toBe("1500");
    expect(payments[0].status).toBe("confirmed");
  });

  it("does not join the same hash across two networks", () => {
    const payments = joinConfirmations(parseOrThrow(documentJson(networkMismatchDocument)));

    expect(payments).toHaveLength(2);
    expect(payments.map((row) => row.status).sort()).toEqual([
      "missing_confirmation",
      "orphan_confirmation"
    ]);
  });

  it("drops a duplicate confirmation instead of counting it twice", () => {
    const payments = joinConfirmations(parseOrThrow(documentJson(duplicateConfirmationDocument)));

    expect(payments).toHaveLength(1);
    expect(payments[0].confirmation?.confirmedAt).toBe("1800");
    expect(payments[0].duplicateConfirmations).toHaveLength(1);
    expect(payments[0].exclusions.some((item) => item.reason === "duplicate_confirmation")).toBe(
      true
    );
  });

  it("joins hashes that differ only by case and preserves the first spelling", () => {
    const json = documentJson({
      submissions: [{ network: "testnet", hash: hashCase.toUpperCase(), submittedAt: "1000" }],
      confirmations: [{ network: "testnet", hash: hashCase, confirmedAt: "1400" }]
    });
    const payments = joinConfirmations(parseOrThrow(json));

    expect(payments).toHaveLength(1);
    expect(payments[0].hash).toBe(hashCase.toUpperCase());
    expect(payments[0].firstAttemptDelayMs).toBe("400");
  });

  it("marks a submission with no confirmation as missing evidence", () => {
    const json = documentJson({
      submissions: [{ network: "testnet", hash: hashOrdinary, submittedAt: "1000" }],
      confirmations: []
    });
    const payments = joinConfirmations(parseOrThrow(json));

    expect(payments[0].status).toBe("missing_confirmation");
    expect(payments[0].confirmation).toBeNull();
  });

  it("preserves an exact ledger integer string past the safe integer range", () => {
    const ledger = "9007199254740993";
    const json = documentJson({
      submissions: [{ network: "testnet", hash: hashOrdinary, submittedAt: "1000" }],
      confirmations: [{ network: "testnet", hash: hashOrdinary, confirmedAt: "1100", ledger }]
    });
    const payments = joinConfirmations(parseOrThrow(json));

    expect(payments[0].confirmation?.ledger).toBe(ledger);
  });
});
