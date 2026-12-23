import { describe, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { expectNoAxeViolations } from "@/core/testing/axe";
import { DeploymentInventoryPanel } from "@/features/deployment-inventory/components/DeploymentInventoryPanel";
import { copy } from "@/features/deployment-inventory/copy";
import { emptyJson } from "@/features/deployment-inventory/fixtures/records.fixture";

describe("DeploymentInventoryPanel accessibility", () => {
  it("has no WCAG A/AA violations in its initial state", async () => {
    const { container } = renderFeature(<DeploymentInventoryPanel />);
    await expectNoAxeViolations(container);
  });

  it("has no violations in the error state", async () => {
    const { container, user } = renderFeature(<DeploymentInventoryPanel />);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByRole("alert");
    await expectNoAxeViolations(container);
  });

  it("has no violations with the sample inventory shown", async () => {
    const { container, user } = renderFeature(<DeploymentInventoryPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByText(copy.summaryTitle);
    await expectNoAxeViolations(container);
  });

  it("has no violations with an empty result shown", async () => {
    const { container, user } = renderFeature(<DeploymentInventoryPanel />);
    await user.click(screen.getByLabelText(copy.formLabel));
    await user.paste(emptyJson);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByText(copy.emptyResultDescription);
    await expectNoAxeViolations(container);
  });
});
