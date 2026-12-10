import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "@/core/testing/axe";
import { renderFeature, screen } from "@/core/testing/render";
import { OfferFillReconcilerPanel } from "@/features/offer-fill-reconciler/components/OfferFillReconcilerPanel";
import {
  copy,
  errorCopy,
  outcomeLabels,
} from "@/features/offer-fill-reconciler/copy";

describe("OfferFillReconcilerPanel accessibility", () => {
  it("has no WCAG A/AA violations across idle, error, and reconciled states", async () => {
    const { container, user } = renderFeature(<OfferFillReconcilerPanel />);
    await expectNoAxeViolations(container);

    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(
      await screen.findByText(errorCopy.empty_input.title),
    ).toBeInTheDocument();
    await expectNoAxeViolations(container);

    await user.click(
      screen.getByRole("button", { name: copy.loadNormalExample }),
    );
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(
      await screen.findByText(outcomeLabels.filled_in_full),
    ).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});
