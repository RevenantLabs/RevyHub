import { describe, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { expectNoAxeViolations } from "@/core/testing/axe";
import { StorageTrendsPanel } from "@/features/storage-trends/components/StorageTrendsPanel";
import { copy } from "@/features/storage-trends/copy";
import { emptyResultJson, missingPageJson } from "@/features/storage-trends/fixtures/adverse.fixture";
import { sampleJson } from "@/features/storage-trends/fixtures/storageTrends.fixture";

async function analyse(text: string) {
  const view = renderFeature(<StorageTrendsPanel />);
  const field = screen.getByLabelText(copy.formLabel);
  await view.user.click(field);
  await view.user.paste(text);
  await view.user.click(screen.getByRole("button", { name: copy.submit }));
  return view;
}

describe("StorageTrendsPanel accessibility", () => {
  it("has no WCAG A/AA violations in its initial state", async () => {
    const { container } = renderFeature(<StorageTrendsPanel />);
    await expectNoAxeViolations(container);
  });

  it("has no violations in the error state", async () => {
    const { container, user } = renderFeature(<StorageTrendsPanel />);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByRole("alert");
    await expectNoAxeViolations(container);
  });

  it("has no violations with the sample result shown", async () => {
    const { container } = await analyse(sampleJson);
    await screen.findByRole("heading", { name: copy.totalsTitle });
    await expectNoAxeViolations(container);
  });

  it("has no violations with incomplete evidence shown", async () => {
    const { container } = await analyse(missingPageJson);
    await screen.findByText(copy.incompleteTitle);
    await expectNoAxeViolations(container);
  });

  it("has no violations with an empty result shown", async () => {
    const { container } = await analyse(emptyResultJson);
    await screen.findByText(copy.emptyResultTitle);
    await expectNoAxeViolations(container);
  });
});
