import { describe, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { expectNoAxeViolations } from "@/core/testing/axe";
import { PoolPriceBoundsPanel } from "@/features/pool-price-bounds/components/PoolPriceBoundsPanel";
import { copy } from "@/features/pool-price-bounds/copy";
import { annotatedSampleJson, reversedBoundsJson } from "@/features/pool-price-bounds/fixtures/poolPriceBounds.fixture";

describe("PoolPriceBoundsPanel accessibility", () => {
  it("has no WCAG A/AA violations in its initial state", async () => {
    const { container } = renderFeature(<PoolPriceBoundsPanel />);
    await expectNoAxeViolations(container);
  });

  it("has no WCAG A/AA violations with a result shown", async () => {
    const { container, user } = renderFeature(<PoolPriceBoundsPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findAllByText(copy.withinRange, { exact: false });
    await expectNoAxeViolations(container);
  });

  it("has no WCAG A/AA violations while showing validation errors", async () => {
    const { container, user } = renderFeature(<PoolPriceBoundsPanel />);
    await user.click(screen.getByLabelText(copy.formLabel));
    await user.paste(reversedBoundsJson);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByRole("alert");
    await expectNoAxeViolations(container);
  });

  it("keeps the detail view accessible after a keyboard tab change", async () => {
    const { container, user } = renderFeature(<PoolPriceBoundsPanel />);
    await user.click(screen.getByLabelText(copy.formLabel));
    await user.paste(annotatedSampleJson);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    const summary = await screen.findByRole("tab", { name: copy.summaryTab });
    summary.focus();
    await user.keyboard("{ArrowRight}");
    await screen.findByText(copy.boundsTitle);
    await expectNoAxeViolations(container);
  });
});
