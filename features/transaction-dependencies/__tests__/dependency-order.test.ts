import { describe, expect, it } from "vitest";
import { mapTransactionDependencies } from "@/features/transaction-dependencies/lib/map";
import {
  createThenPayJson,
  cycleJson,
  emptyDraftsJson,
  expectedSampleOrder,
  incompleteEvidenceJson,
  internalOrderJson,
  missingTrustlineJson,
  payeeAccount,
  sampleJson
} from "@/features/transaction-dependencies/fixtures/transactionDependencies.fixture";

function mapped(json: string) {
  const result = mapTransactionDependencies(json);
  expect(result.ok).toBe(true);
  if (!result.ok) throw new Error(result.code.code);
  return result.value;
}

describe("orderDrafts", () => {
  it("orders the annotated sample as create, trustline, then payment", () => {
    const result = mapped(sampleJson);
    expect(result.resultKind).toBe("ordered");
    expect(result.order.ordered).toEqual([...expectedSampleOrder]);
    expect(result.order.cycles).toEqual([]);
    expect(result.order.unresolved).toEqual([]);
  });

  it("orders a draft that creates an account needed by another", () => {
    const result = mapped(createThenPayJson);
    expect(result.order.ordered).toEqual(["create-payee", "pay-payee"]);
    expect(result.order.edges.some((edge) => edge.from === "create-payee" && edge.to === "pay-payee")).toBe(
      true
    );
  });

  it("reports a missing trustline instead of inventing an order", () => {
    const result = mapped(missingTrustlineJson);
    expect(result.resultKind).toBe("unresolved");
    expect(result.order.ordered).toEqual([]);
    expect(result.order.unresolved).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: "missing_trustline",
          draftId: "pay-payee",
          account: payeeAccount
        })
      ])
    );
  });

  it("reports a cycle and does not silently order the drafts", () => {
    const result = mapped(cycleJson);
    expect(result.resultKind).toBe("cycle");
    expect(result.order.ordered).toEqual([]);
    expect(result.order.cycles.length).toBeGreaterThan(0);
    const cycle = result.order.cycles[0] ?? [];
    expect(cycle).toEqual(expect.arrayContaining(["draft-a", "draft-b"]));
  });

  it("keeps operations inside one draft in their original order", () => {
    const result = mapped(internalOrderJson);
    expect(result.requirements[0]?.operations.map((operation) => operation.type)).toEqual([
      "createAccount",
      "payment"
    ]);
    expect(result.order.ordered).toEqual(["create-and-pay"]);
  });

  it("distinguishes an empty result from incomplete evidence", () => {
    expect(mapped(emptyDraftsJson).resultKind).toBe("empty");
    const incomplete = mapped(incompleteEvidenceJson);
    expect(incomplete.resultKind).toBe("incomplete");
    expect(incomplete.evidencePresent).toBe(false);
    expect(incomplete.order.unresolved.some((item) => item.kind === "incomplete_account")).toBe(true);
  });
});
