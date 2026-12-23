import { describe, expect, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { withMswHandlers } from "@/core/testing/msw";
import { ConversionGraphPanel } from "@/features/conversion-graph/components/ConversionGraphPanel";
import { copy, errorCopy } from "@/features/conversion-graph/copy";
import { handlers } from "@/features/conversion-graph/msw/handlers";
import {
  replacementForm,
  sampleForm,
  secretSeed
} from "@/features/conversion-graph/fixtures/conversionGraph.fixture";

withMswHandlers(...handlers);

async function loadSample(user: ReturnType<typeof renderFeature>["user"]) {
  await user.click(screen.getByRole("button", { name: copy.loadSample }));
  await user.click(screen.getByRole("button", { name: copy.submit }));
  await screen.findByText(copy.resultTitle);
}

describe("ConversionGraphPanel", () => {
  it("renders the empty state before any input", () => {
    renderFeature(<ConversionGraphPanel />);
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
  });

  it("shows a validation error when submitted empty", async () => {
    const { user } = renderFeature(<ConversionGraphPanel />);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(await screen.findByRole("alert")).toHaveTextContent(errorCopy.empty_snapshot.title);
  });

  it("loads the annotated sample and shows candidate routes", async () => {
    const { user } = renderFeature(<ConversionGraphPanel />);
    await loadSample(user);
    expect(screen.getByText(copy.routesTitle)).toBeInTheDocument();
    expect(screen.getAllByText(copy.connectivityNotice).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/executable liquidity, depth or pricing/i).length).toBeGreaterThan(0);
  });

  it("corrects invalid JSON and then shows a result", async () => {
    const { user } = renderFeature(<ConversionGraphPanel />);
    await user.click(screen.getByLabelText(copy.snapshotLabel));
    await user.paste("{bad");
    await user.type(screen.getByLabelText(copy.sourceLabel), sampleForm.source);
    await user.type(screen.getByLabelText(copy.destinationLabel), sampleForm.destination);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(await screen.findByRole("alert")).toHaveTextContent(errorCopy.invalid_json.title);

    await user.clear(screen.getByLabelText(copy.snapshotLabel));
    await user.click(screen.getByLabelText(copy.snapshotLabel));
    await user.paste(sampleForm.snapshot);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(await screen.findByText(copy.resultTitle)).toBeInTheDocument();
  });

  it("replaces sample results and resets without retaining them", async () => {
    const { user } = renderFeature(<ConversionGraphPanel />);
    await loadSample(user);
    await user.clear(screen.getByLabelText(copy.snapshotLabel));
    expect(screen.queryByText(copy.resultTitle)).not.toBeInTheDocument();

    await user.click(screen.getByLabelText(copy.snapshotLabel));
    await user.paste(replacementForm.snapshot);
    await user.clear(screen.getByLabelText(copy.hopLimitLabel));
    await user.type(screen.getByLabelText(copy.hopLimitLabel), replacementForm.hopLimit);
    await user.clear(screen.getByLabelText(copy.sourceLabel));
    await user.type(screen.getByLabelText(copy.sourceLabel), replacementForm.source);
    await user.clear(screen.getByLabelText(copy.destinationLabel));
    await user.type(screen.getByLabelText(copy.destinationLabel), replacementForm.destination);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(await screen.findByText(copy.resultTitle)).toBeInTheDocument();
    expect(screen.getByText("replacement-snapshot")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: copy.reset }));
    expect(screen.queryByText(copy.resultTitle)).not.toBeInTheDocument();
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
  });

  it("rejects a secret seed without rendering it", async () => {
    const { user } = renderFeature(<ConversionGraphPanel />);
    await user.click(screen.getByLabelText(copy.snapshotLabel));
    await user.paste(secretSeed);
    expect(await screen.findByRole("alert")).toHaveTextContent(errorCopy.secret_key.title);
    expect(document.body.textContent).not.toContain(secretSeed);
  });
});
