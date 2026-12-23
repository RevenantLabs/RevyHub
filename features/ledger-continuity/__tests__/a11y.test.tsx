import { describe, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { expectNoAxeViolations } from "@/core/testing/axe";
import { LedgerContinuityPanel } from "@/features/ledger-continuity/components/LedgerContinuityPanel";
import { copy } from "@/features/ledger-continuity/copy";
describe("ledger continuity accessibility", () => {
  it("passes in idle and result states", async () => {
    const { container, user } = renderFeature(<LedgerContinuityPanel />);
    await expectNoAxeViolations(container);
    await user.click(screen.getByRole("button", { name: copy.sample }));
    await user.click(screen.getByRole("button", { name: copy.analyze }));
    await screen.findByText(copy.summaryTitle);
    await expectNoAxeViolations(container);
  });
});
