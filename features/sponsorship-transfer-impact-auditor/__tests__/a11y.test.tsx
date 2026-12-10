import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "@/core/testing/axe";
import { renderFeature, screen } from "@/core/testing/render";
import { SponsorshipTransferImpactAuditorPanel } from "@/features/sponsorship-transfer-impact-auditor/components/SponsorshipTransferImpactAuditorPanel";
import { copy, errorCopy } from "@/features/sponsorship-transfer-impact-auditor/copy";

describe("SponsorshipTransferImpactAuditorPanel accessibility", () => {
  it("has no WCAG A/AA violations in initial, success, and error states", async () => {
    const { container, user } = renderFeature(
      <SponsorshipTransferImpactAuditorPanel />,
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
    expect(await screen.findByText(copy.totalsTitle)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});
