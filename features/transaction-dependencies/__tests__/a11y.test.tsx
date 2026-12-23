import { describe, expect, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { expectNoAxeViolations } from "@/core/testing/axe";
import { TransactionDependenciesPanel } from "@/features/transaction-dependencies/components/TransactionDependenciesPanel";
import { copy } from "@/features/transaction-dependencies/copy";
import {
  missingTrustlineJson,
  sampleJson
} from "@/features/transaction-dependencies/fixtures/transactionDependencies.fixture";

describe("TransactionDependenciesPanel accessibility", () => {
  it("has no WCAG A/AA violations in its initial state", async () => {
    const { container } = renderFeature(<TransactionDependenciesPanel />);
    await expectNoAxeViolations(container);
  });

  it("has no WCAG A/AA violations once the sample order is shown", async () => {
    const { container, user } = renderFeature(<TransactionDependenciesPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByText(copy.summaryTitle);
    await expectNoAxeViolations(container);
  });

  it("has no WCAG A/AA violations when a missing trustline is shown", async () => {
    const { container, user } = renderFeature(<TransactionDependenciesPanel />);
    await user.click(screen.getByLabelText(copy.formLabel));
    await user.paste(missingTrustlineJson);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByText(copy.summaryTitle);
    await expectNoAxeViolations(container);
  });

  it("has no WCAG A/AA violations in the error state", async () => {
    const { container, user } = renderFeature(<TransactionDependenciesPanel />);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByRole("alert");
    await expectNoAxeViolations(container);
  });

  it("keeps summary and detail reachable from the sample result", async () => {
    const { user } = renderFeature(<TransactionDependenciesPanel />);
    await user.click(screen.getByLabelText(copy.formLabel));
    await user.paste(sampleJson);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByText(copy.summaryTitle);
    expect(screen.getByText(copy.requirementsTitle)).toBeInTheDocument();
    expect(screen.getByText(copy.detailTitle)).toBeInTheDocument();
  });
});
