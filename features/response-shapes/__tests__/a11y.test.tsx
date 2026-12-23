import { describe, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { expectNoAxeViolations } from "@/core/testing/axe";
import { ResponseShapesPanel } from "@/features/response-shapes/components/ResponseShapesPanel";
import { copy } from "@/features/response-shapes/copy";
import { identicalBundleText } from "@/features/response-shapes/fixtures/responseShapes.fixture";
import { malformedJson } from "@/features/response-shapes/fixtures/boundary.fixture";

describe("ResponseShapesPanel accessibility", () => {
  it("has no WCAG A/AA violations in its initial state", async () => {
    const { container } = renderFeature(<ResponseShapesPanel />);
    await expectNoAxeViolations(container);
  });

  it("has no violations in the error state", async () => {
    const { container, user } = renderFeature(<ResponseShapesPanel />);
    await user.click(screen.getByLabelText(copy.bundleLabel));
    await user.paste(malformedJson);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByRole("alert");
    await expectNoAxeViolations(container);
  });

  it("has no violations with a result shown", async () => {
    const { container, user } = renderFeature(<ResponseShapesPanel />);
    await user.click(screen.getByLabelText(copy.bundleLabel));
    await user.paste(identicalBundleText);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByText(copy.emptyResultTitle);
    await expectNoAxeViolations(container);
  });

  it("has no violations on the sampling detail view", async () => {
    const { container, user } = renderFeature(<ResponseShapesPanel />);
    await user.click(screen.getByLabelText(copy.bundleLabel));
    await user.paste(identicalBundleText);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByText(copy.emptyResultTitle);
    await user.click(screen.getByRole("tab", { name: copy.samplingTab }));
    await screen.findByText(copy.samplingTitle);
    await expectNoAxeViolations(container);
  });
});
