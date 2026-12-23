import { describe, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { expectNoAxeViolations } from "@/core/testing/axe";
import { RecipientReadinessPanel } from "@/features/recipient-readiness/components/RecipientReadinessPanel";
import { copy } from "@/features/recipient-readiness/copy";
import { sampleJson } from "@/features/recipient-readiness/fixtures/recipientReadiness.fixture";

describe("RecipientReadinessPanel accessibility", () => {
  it("has no WCAG A/AA violations in its initial state", async () => {
    const { container } = renderFeature(<RecipientReadinessPanel />);
    await expectNoAxeViolations(container);
  });

  it("has no WCAG A/AA violations once a summary is shown", async () => {
    const { container, user } = renderFeature(<RecipientReadinessPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByRole("heading", { name: copy.summaryTitle });
    await expectNoAxeViolations(container);
  });

  it("has no WCAG A/AA violations on the detail view", async () => {
    const { container, user } = renderFeature(<RecipientReadinessPanel />);
    await user.click(screen.getByLabelText(copy.formLabel));
    await user.paste(sampleJson);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByRole("heading", { name: copy.summaryTitle });
    await user.click(screen.getByRole("tab", { name: copy.detailTab }));
    await screen.findByText(copy.indexTitle);
    await expectNoAxeViolations(container);
  });

  it("has no WCAG A/AA violations in the error state", async () => {
    const { container, user } = renderFeature(<RecipientReadinessPanel />);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByRole("alert");
    await expectNoAxeViolations(container);
  });
});
