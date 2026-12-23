import { describe, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { expectNoAxeViolations } from "@/core/testing/axe";
import { SponsorshipChainPanel } from "@/features/sponsorship-chain/components/SponsorshipChainPanel";
import { copy } from "@/features/sponsorship-chain/copy";
describe("sponsorship chain accessibility", () => {
  it("has no WCAG A/AA violations initially", async () => {
    const { container } = renderFeature(<SponsorshipChainPanel />);
    await expectNoAxeViolations(container);
  });
  it("has no WCAG A/AA violations with results", async () => {
    const { container, user } = renderFeature(<SponsorshipChainPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByText(copy.complete);
    await expectNoAxeViolations(container);
  });
});
