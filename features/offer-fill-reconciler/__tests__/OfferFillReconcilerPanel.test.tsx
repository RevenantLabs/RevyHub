import { describe, expect, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { OfferFillReconcilerPanel } from "@/features/offer-fill-reconciler/components/OfferFillReconcilerPanel";
import {
  copy,
  errorCopy,
  outcomeLabels,
} from "@/features/offer-fill-reconciler/copy";
import { syntheticSecretSeed } from "@/features/offer-fill-reconciler/fixtures/boundary.fixture";

describe("OfferFillReconcilerPanel", () => {
  it("renders edited partial fill, cancellation boundary, and refuses secret seeds", async () => {
    const { user } = renderFeature(<OfferFillReconcilerPanel />);
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: copy.loadNormalExample }),
    );
    await user.click(screen.getByRole("button", { name: copy.submit }));

    expect(
      await screen.findByText(outcomeLabels.filled_in_full),
    ).toBeInTheDocument();
    expect(screen.getByText("70 USDC")).toBeInTheDocument();
    expect(screen.getByText("280 XLM")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: copy.loadBoundaryExample }),
    );
    await user.click(screen.getByRole("button", { name: copy.submit }));

    expect(
      await screen.findByText(outcomeLabels.cancelled_no_fill),
    ).toBeInTheDocument();
    expect(screen.getByText(copy.gapsTitle)).toBeInTheDocument();

    const jsonBox = screen.getByLabelText(new RegExp(copy.evidenceLabel));
    await user.clear(jsonBox);
    await user.click(jsonBox);
    await user.paste(syntheticSecretSeed);
    await user.click(screen.getByRole("button", { name: copy.submit }));

    expect(
      await screen.findByText(errorCopy.invalid_input.title),
    ).toBeInTheDocument();
    expect(document.body.textContent).not.toContain(syntheticSecretSeed);
  });
});
