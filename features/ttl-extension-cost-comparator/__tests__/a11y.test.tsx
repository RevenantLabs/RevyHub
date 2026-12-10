import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "@/core/testing/axe";
import { renderFeature, screen } from "@/core/testing/render";
import { TtlExtensionCostComparatorPanel } from "@/features/ttl-extension-cost-comparator/components/TtlExtensionCostComparatorPanel";
import {
  copy,
  errorCopy,
} from "@/features/ttl-extension-cost-comparator/copy";

describe("TtlExtensionCostComparatorPanel accessibility", () => {
  it("has no WCAG A/AA violations in initial, error, and result states", async () => {
    const { container, user } = renderFeature(
      <TtlExtensionCostComparatorPanel />,
    );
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
    expect(await screen.findByText(copy.metricsTitle)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});
