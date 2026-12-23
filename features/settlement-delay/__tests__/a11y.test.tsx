import { describe, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { expectNoAxeViolations } from "@/core/testing/axe";
import { SettlementDelayPanel } from "@/features/settlement-delay/components/SettlementDelayPanel";
import { copy } from "@/features/settlement-delay/copy";
import { invalidHashJson, singleJson } from "@/features/settlement-delay/fixtures/settlementDelay.fixture";

describe("SettlementDelayPanel accessibility", () => {
  it("has no WCAG A/AA violations in its initial state", async () => {
    const { container } = renderFeature(<SettlementDelayPanel />);
    await expectNoAxeViolations(container);
  });

  it("has no WCAG A/AA violations once a complete report is shown", async () => {
    const { container, user } = renderFeature(<SettlementDelayPanel />);

    await user.click(screen.getByLabelText(copy.formLabel));
    await user.paste(singleJson);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByRole("heading", { name: copy.summaryTitle });

    await expectNoAxeViolations(container);
  });

  it("has no WCAG A/AA violations for the annotated incomplete sample", async () => {
    const { container, user } = renderFeature(<SettlementDelayPanel />);

    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByText(copy.joinTitle);

    await expectNoAxeViolations(container);
  });

  it("has no WCAG A/AA violations in the error state", async () => {
    const { container, user } = renderFeature(<SettlementDelayPanel />);

    await user.click(screen.getByLabelText(copy.formLabel));
    await user.paste(invalidHashJson);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByRole("alert");

    await expectNoAxeViolations(container);
  });
});
