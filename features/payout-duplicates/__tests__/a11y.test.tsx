import { describe, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { expectNoAxeViolations } from "@/core/testing/axe";
import { PayoutDuplicatesPanel } from "@/features/payout-duplicates/components/PayoutDuplicatesPanel";
import { copy } from "@/features/payout-duplicates/copy";
import {
  annotatedSampleJson,
  reversedAmountJson
} from "@/features/payout-duplicates/fixtures/payoutDuplicates.fixture";

describe("PayoutDuplicatesPanel accessibility", () => {
  it("has no WCAG A/AA violations in its initial state", async () => {
    const { container } = renderFeature(<PayoutDuplicatesPanel />);
    await expectNoAxeViolations(container);
  });

  it("has no WCAG A/AA violations with a result shown", async () => {
    const { container, user } = renderFeature(<PayoutDuplicatesPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByRole("tab", { name: copy.summaryTab });
    await expectNoAxeViolations(container);
  });

  it("has no WCAG A/AA violations while showing validation errors", async () => {
    const { container, user } = renderFeature(<PayoutDuplicatesPanel />);
    await user.click(screen.getByLabelText(copy.formLabel));
    await user.paste(reversedAmountJson);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByRole("alert");
    await expectNoAxeViolations(container);
  });

  it("keeps the detail view accessible after a keyboard tab change", async () => {
    const { container, user } = renderFeature(<PayoutDuplicatesPanel />);
    await user.click(screen.getByLabelText(copy.formLabel));
    await user.paste(annotatedSampleJson);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    const summary = await screen.findByRole("tab", { name: copy.summaryTab });
    summary.focus();
    await user.keyboard("{ArrowRight}");
    await screen.findByText(copy.fingerprintTitle);
    await expectNoAxeViolations(container);
  });
});
