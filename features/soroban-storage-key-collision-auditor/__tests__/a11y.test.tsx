import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "@/core/testing/axe";
import { renderFeature, screen } from "@/core/testing/render";
import { SorobanStorageKeyCollisionAuditorPanel } from "@/features/soroban-storage-key-collision-auditor/components/SorobanStorageKeyCollisionAuditorPanel";
import {
  copy,
  errorCopy,
} from "@/features/soroban-storage-key-collision-auditor/copy";

describe("SorobanStorageKeyCollisionAuditorPanel accessibility", () => {
  it("has no WCAG A/AA violations in initial, error, and result states", async () => {
    const { container, user } = renderFeature(
      <SorobanStorageKeyCollisionAuditorPanel />,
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
    expect(await screen.findByText(copy.groupsTitle)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});
