import { describe, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { expectNoAxeViolations } from "@/core/testing/axe";
import { AliasConflictsPanel } from "@/features/alias-conflicts/components/AliasConflictsPanel";
import { copy } from "@/features/alias-conflicts/copy";
describe("alias detector accessibility", () => {
  it("passes in idle and result states", async () => {
    const { container, user } = renderFeature(<AliasConflictsPanel />);
    await expectNoAxeViolations(container);
    await user.click(screen.getByRole("button", { name: copy.sample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await expectNoAxeViolations(container);
  });
});
