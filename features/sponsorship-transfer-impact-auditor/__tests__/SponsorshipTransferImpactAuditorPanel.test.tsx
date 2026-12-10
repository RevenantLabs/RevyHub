import { describe, expect, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { SponsorshipTransferImpactAuditorPanel } from "@/features/sponsorship-transfer-impact-auditor/components/SponsorshipTransferImpactAuditorPanel";
import { copy, errorCopy } from "@/features/sponsorship-transfer-impact-auditor/copy";
import { syntheticSecretSeed } from "@/features/sponsorship-transfer-impact-auditor/fixtures/boundary.fixture";

describe("SponsorshipTransferImpactAuditorPanel", () => {
  it("renders normal example, boundary counter-gap warning, and rejects secret seeds", async () => {
    const { user } = renderFeature(<SponsorshipTransferImpactAuditorPanel />);

    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: copy.loadNormalExample }),
    );
    await user.click(screen.getByRole("button", { name: copy.submit }));

    expect(await screen.findByText(copy.totalsTitle)).toBeInTheDocument();
    expect(screen.getByText("+1 XLM")).toBeInTheDocument();
    expect(screen.getByText("-0.5 XLM")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: copy.loadBoundaryExample }),
    );
    await user.click(screen.getByRole("button", { name: copy.submit }));

    expect(await screen.findByText(copy.gapsTitle)).toBeInTheDocument();

    const beforeField = screen.getByLabelText(new RegExp(copy.beforeLabel.slice(0, 15)));
    await user.clear(beforeField);
    await user.click(beforeField);
    await user.paste(syntheticSecretSeed);
    await user.click(screen.getByRole("button", { name: copy.submit }));

    expect(
      await screen.findByText(errorCopy.invalid_input.title),
    ).toBeInTheDocument();
    expect(document.body.textContent).not.toContain(syntheticSecretSeed);
  });
});
