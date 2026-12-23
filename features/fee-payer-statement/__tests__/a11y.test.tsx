import { describe, expect, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { expectNoAxeViolations } from "@/core/testing/axe";
import { FeePayerStatementPanel } from "@/features/fee-payer-statement/components/FeePayerStatementPanel";
import { copy } from "@/features/fee-payer-statement/copy";
import {
  missingFeeJson,
  sampleJson
} from "@/features/fee-payer-statement/fixtures/feePayerStatement.fixture";

describe("FeePayerStatementPanel accessibility", () => {
  it("has no WCAG A/AA violations in its initial state", async () => {
    const { container } = renderFeature(<FeePayerStatementPanel />);
    await expectNoAxeViolations(container);
  });

  it("has no WCAG A/AA violations once a statement is shown", async () => {
    const { container, user } = renderFeature(<FeePayerStatementPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByText(copy.summaryTitle);
    await expectNoAxeViolations(container);
  });

  it("has no WCAG A/AA violations in the error state", async () => {
    const { container, user } = renderFeature(<FeePayerStatementPanel />);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByRole("alert");
    await expectNoAxeViolations(container);
  });

  it("has no WCAG A/AA violations when evidence is incomplete", async () => {
    const { container, user } = renderFeature(<FeePayerStatementPanel />);
    await user.click(screen.getByLabelText(copy.formLabel));
    await user.paste(missingFeeJson);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByText(copy.summaryKindIncomplete);
    await expectNoAxeViolations(container);
  });

  it("keeps summary and detail regions keyboard reachable", async () => {
    const { user } = renderFeature(<FeePayerStatementPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByText(copy.summaryTitle);

    expect(screen.getByRole("region", { name: copy.summaryRegion })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: copy.dailyTableLabel })).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("region", { name: copy.resolutionTableLabel })).toHaveAttribute(
      "tabindex",
      "0"
    );
    expect(sampleJson.length).toBeGreaterThan(0);
  });
});
