import { describe, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { expectNoAxeViolations } from "@/core/testing/axe";
import { withMswHandlers } from "@/core/testing/msw";
import { ConversionGraphPanel } from "@/features/conversion-graph/components/ConversionGraphPanel";
import { copy } from "@/features/conversion-graph/copy";
import { handlers } from "@/features/conversion-graph/msw/handlers";

withMswHandlers(...handlers);

describe("ConversionGraphPanel accessibility", () => {
  it("has no WCAG A/AA violations in its initial state", async () => {
    const { container } = renderFeature(<ConversionGraphPanel />);
    await expectNoAxeViolations(container);
  });

  it("has no WCAG A/AA violations once a result is shown", async () => {
    const { container, user } = renderFeature(<ConversionGraphPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByText(copy.resultTitle);
    await expectNoAxeViolations(container);
  });

  it("has no WCAG A/AA violations in the error state", async () => {
    const { container, user } = renderFeature(<ConversionGraphPanel />);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByRole("alert");
    await expectNoAxeViolations(container);
  });
});
