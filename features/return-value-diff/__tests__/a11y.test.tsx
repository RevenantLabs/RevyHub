import { describe, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { expectNoAxeViolations } from "@/core/testing/axe";
import { ReturnValueDiffPanel } from "@/features/return-value-diff/components/ReturnValueDiffPanel";
import { copy } from "@/features/return-value-diff/copy";
import {
  i32Capture,
  sampleAfter,
  sampleBefore,
  unsupportedCapture
} from "@/features/return-value-diff/fixtures/returnValueDiff.fixture";

describe("ReturnValueDiffPanel accessibility", () => {
  it("has no WCAG A/AA violations in its initial state", async () => {
    const { container } = renderFeature(<ReturnValueDiffPanel />);
    await expectNoAxeViolations(container);
  });

  it("has no violations in the error state", async () => {
    const { container, user } = renderFeature(<ReturnValueDiffPanel />);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByRole("alert");
    await expectNoAxeViolations(container);
  });

  it("has no violations with a type-change result shown", async () => {
    const { container, user } = renderFeature(<ReturnValueDiffPanel />);
    await user.click(screen.getByLabelText(copy.beforeLabel));
    await user.paste(sampleBefore);
    await user.click(screen.getByLabelText(copy.afterLabel));
    await user.paste(sampleAfter);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByText(copy.differencesTitle);
    await expectNoAxeViolations(container);
  });

  it("has no violations with incomplete evidence shown", async () => {
    const { container, user } = renderFeature(<ReturnValueDiffPanel />);
    await user.click(screen.getByLabelText(copy.beforeLabel));
    await user.paste(i32Capture);
    await user.click(screen.getByLabelText(copy.afterLabel));
    await user.paste(unsupportedCapture);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByText(copy.incompleteTitle);
    await expectNoAxeViolations(container);
  });
});
