import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "@/core/testing/axe";
import { renderFeature, screen } from "@/core/testing/render";
import { SorobanDiagnosticEventTimelinePanel } from "@/features/soroban-diagnostic-event-timeline/components/SorobanDiagnosticEventTimelinePanel";
import {
  copy,
  errorCopy,
} from "@/features/soroban-diagnostic-event-timeline/copy";

describe("SorobanDiagnosticEventTimelinePanel accessibility", () => {
  it("has no WCAG A/AA violations in idle, error, and decoded states", async () => {
    const { container, user } = renderFeature(
      <SorobanDiagnosticEventTimelinePanel />,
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
    expect(await screen.findByText(copy.rowsTitle)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});
