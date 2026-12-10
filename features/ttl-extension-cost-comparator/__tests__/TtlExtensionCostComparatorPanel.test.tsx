import { describe, expect, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { TtlExtensionCostComparatorPanel } from "@/features/ttl-extension-cost-comparator/components/TtlExtensionCostComparatorPanel";
import {
  copy,
  errorCopy,
} from "@/features/ttl-extension-cost-comparator/copy";
import { syntheticSecretSeed } from "@/features/ttl-extension-cost-comparator/fixtures/boundary.fixture";

describe("TtlExtensionCostComparatorPanel", () => {
  it("renders normal pair, failed/large-fee boundary, and rejects secret seeds", async () => {
    const { user } = renderFeature(<TtlExtensionCostComparatorPanel />);
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: copy.loadNormalExample }),
    );
    await user.click(screen.getByRole("button", { name: copy.submit }));

    expect(await screen.findByText(copy.metricsTitle)).toBeInTheDocument();
    expect(screen.getByText("+140000 stroops (+0.014 XLM)")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: copy.loadBoundaryExample }),
    );
    await user.click(screen.getByRole("button", { name: copy.submit }));

    expect(await screen.findByText(copy.gapsTitle)).toBeInTheDocument();
    expect(screen.getByText(/90071992547409931 stroops/)).toBeInTheDocument();

    const baseField = screen.getByLabelText(
      new RegExp(copy.baselineLabel.slice(0, 15)),
    );
    await user.clear(baseField);
    await user.click(baseField);
    await user.paste(syntheticSecretSeed);
    await user.click(screen.getByRole("button", { name: copy.submit }));

    expect(
      await screen.findByText(errorCopy.invalid_input.title),
    ).toBeInTheDocument();
    expect(document.body.textContent).not.toContain(syntheticSecretSeed);
  });
});
