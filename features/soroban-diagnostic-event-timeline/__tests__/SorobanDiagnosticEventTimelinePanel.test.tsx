import { describe, expect, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { SorobanDiagnosticEventTimelinePanel } from "@/features/soroban-diagnostic-event-timeline/components/SorobanDiagnosticEventTimelinePanel";
import {
  copy,
  errorCopy,
} from "@/features/soroban-diagnostic-event-timeline/copy";
import { syntheticSecretSeed } from "@/features/soroban-diagnostic-event-timeline/fixtures/boundary.fixture";

describe("SorobanDiagnosticEventTimelinePanel", () => {
  it("renders normal committed + diagnostic timeline, boundary failed/nested/malformed evidence, and rejects secret seeds", async () => {
    const { user } = renderFeature(<SorobanDiagnosticEventTimelinePanel />);
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: copy.loadNormalExample }),
    );
    await user.click(screen.getByRole("button", { name: copy.submit }));

    expect(await screen.findByText(copy.noticeTitle)).toBeInTheDocument();
    expect(screen.getByText("committed_contract_event")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: copy.loadBoundaryExample }),
    );
    await user.click(screen.getByRole("button", { name: copy.submit }));

    expect(await screen.findByText("Failed call")).toBeInTheDocument();
    expect(screen.getByText("Depth truncated")).toBeInTheDocument();
    expect(screen.getByText("malformed_entry")).toBeInTheDocument();

    const bundleField = screen.getByLabelText(
      new RegExp(copy.bundleLabel.slice(0, 20)),
    );
    await user.clear(bundleField);
    await user.click(bundleField);
    await user.paste(syntheticSecretSeed);
    await user.click(screen.getByRole("button", { name: copy.submit }));

    expect(
      await screen.findByText(errorCopy.invalid_input.title),
    ).toBeInTheDocument();
    expect(document.body.textContent).not.toContain(syntheticSecretSeed);
  });
});
