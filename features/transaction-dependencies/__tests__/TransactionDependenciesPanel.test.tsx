import { describe, expect, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { TransactionDependenciesPanel } from "@/features/transaction-dependencies/components/TransactionDependenciesPanel";
import { copy, errorCopy, unresolvedCopy } from "@/features/transaction-dependencies/copy";
import {
  cycleJson,
  emptyDraftsJson,
  expectedSampleOrder,
  incompleteEvidenceJson,
  invalidAddressJson,
  missingTrustlineJson,
  sampleJson,
  secretDocumentJson,
  secretSeed
} from "@/features/transaction-dependencies/fixtures/transactionDependencies.fixture";

type User = ReturnType<typeof renderFeature>["user"];

async function pasteAndMap(user: User, json: string) {
  await user.click(screen.getByLabelText(copy.formLabel));
  await user.clear(screen.getByLabelText(copy.formLabel));
  await user.paste(json);
  await user.click(screen.getByRole("button", { name: copy.submit }));
}

describe("TransactionDependenciesPanel", () => {
  it("shows the empty state and sample annotation before any mapping", () => {
    renderFeature(<TransactionDependenciesPanel />);
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
    expect(screen.getByText(copy.sampleExpectedBody)).toBeInTheDocument();
  });

  it("loads the sample and shows the expected order", async () => {
    const { user } = renderFeature(<TransactionDependenciesPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    expect(screen.getByLabelText(copy.formLabel)).toHaveValue(sampleJson);
    await user.click(screen.getByRole("button", { name: copy.submit }));

    expect(await screen.findByText(copy.summaryTitle)).toBeInTheDocument();
    expect(screen.getByText(copy.orderList([...expectedSampleOrder]))).toBeInTheDocument();
    expect(screen.getByText(copy.kindOrdered)).toBeInTheDocument();
  });

  it("lets the user replace the sample and reset without keeping the old result", async () => {
    const { user } = renderFeature(<TransactionDependenciesPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByText(copy.summaryTitle);

    await pasteAndMap(user, missingTrustlineJson);
    expect(await screen.findByText(unresolvedCopy.missing_trustline)).toBeInTheDocument();
    expect(screen.queryByText(copy.orderList([...expectedSampleOrder]))).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: copy.reset }));
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
    expect(screen.queryByText(copy.summaryTitle)).not.toBeInTheDocument();
    expect(screen.getByLabelText(copy.formLabel)).toHaveValue("");
  });

  it("reports a cycle without ordering those drafts", async () => {
    const { user } = renderFeature(<TransactionDependenciesPanel />);
    await pasteAndMap(user, cycleJson);
    expect(await screen.findByText(copy.cycleTitle)).toBeInTheDocument();
    expect(screen.getByText(copy.orderedEmpty)).toBeInTheDocument();
  });

  it("distinguishes empty results and incomplete evidence", async () => {
    const { user } = renderFeature(<TransactionDependenciesPanel />);
    await pasteAndMap(user, emptyDraftsJson);
    expect(await screen.findByText(copy.emptyResultTitle)).toBeInTheDocument();
    expect(screen.getByText(copy.kindEmpty)).toBeInTheDocument();

    await pasteAndMap(user, incompleteEvidenceJson);
    expect(await screen.findByText(copy.incompleteTitle)).toBeInTheDocument();
    expect(screen.getAllByText(copy.kindIncomplete).length).toBeGreaterThan(0);
  });

  it("shows a field path for an invalid destination", async () => {
    const { user } = renderFeature(<TransactionDependenciesPanel />);
    await pasteAndMap(user, invalidAddressJson);
    expect(await screen.findByRole("alert")).toHaveTextContent(errorCopy.invalid_document.title);
    expect(screen.getByText(/drafts\[0\]\.operations\[0\]\.destination/)).toBeInTheDocument();
  });

  it("never renders a rejected secret key", async () => {
    const { user } = renderFeature(<TransactionDependenciesPanel />);
    await pasteAndMap(user, secretDocumentJson);
    expect(await screen.findByRole("alert")).toHaveTextContent(errorCopy.secret_key.title);
    expect(document.body.textContent ?? "").not.toContain(secretSeed);
    expect(screen.getByLabelText(copy.formLabel)).toHaveValue("");
  });
});
