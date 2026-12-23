import { describe, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { expectNoAxeViolations } from "@/core/testing/axe";
import { MetadataHistoryPanel } from "@/features/metadata-history/components/MetadataHistoryPanel";
import { copy } from "@/features/metadata-history/copy";

describe("MetadataHistoryPanel accessibility", () => {
  it("has no WCAG A/AA violations in its initial state", async () => {
    const { container } = renderFeature(<MetadataHistoryPanel />);
    await expectNoAxeViolations(container);
  });

  it("has no WCAG A/AA violations with revision history on screen", async () => {
    const { container, user } = renderFeature(<MetadataHistoryPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    await screen.findByText(copy.resultTitle);
    await expectNoAxeViolations(container);
  });
});
