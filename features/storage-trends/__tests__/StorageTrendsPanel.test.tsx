import { describe, expect, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { StorageTrendsPanel } from "@/features/storage-trends/components/StorageTrendsPanel";
import { copy, errorCopy } from "@/features/storage-trends/copy";
import {
  emptyResultJson,
  invalidJsonText,
  missingPageJson,
  secretSeed
} from "@/features/storage-trends/fixtures/adverse.fixture";
import { sampleExpected } from "@/features/storage-trends/fixtures/storageTrends.fixture";
import { formatByteSize } from "@/features/storage-trends/lib/format";

async function analyse(text: string) {
  const view = renderFeature(<StorageTrendsPanel />);
  const field = screen.getByLabelText(copy.formLabel);
  await view.user.clear(field);
  await view.user.click(field);
  await view.user.paste(text);
  await view.user.click(screen.getByRole("button", { name: copy.submit }));
  return view;
}

describe("StorageTrendsPanel", () => {
  it("renders the empty state and annotated sample before any input", () => {
    renderFeature(<StorageTrendsPanel />);
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
    expect(screen.getByText(copy.sampleTitle)).toBeInTheDocument();
    expect(screen.getByLabelText(copy.formLabel)).toHaveAccessibleDescription(copy.formHint);
  });

  it("announces empty input once", async () => {
    const { user } = renderFeature(<StorageTrendsPanel />);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    const alerts = await screen.findAllByRole("alert");
    expect(alerts).toHaveLength(1);
    expect(alerts[0]).toHaveTextContent(errorCopy.empty_input.title);
  });

  it("loads the sample and shows encoded bytes separate from rent", async () => {
    const { user } = renderFeature(<StorageTrendsPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(await screen.findByRole("heading", { name: copy.totalsTitle })).toBeInTheDocument();
    expect(screen.getAllByText(formatByteSize(sampleExpected.firstObservedBytes)).length).toBeGreaterThan(0);
    expect(screen.getByText(copy.columnRent)).toBeInTheDocument();
    expect(screen.getAllByText("Resized").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Newly observed").length).toBeGreaterThan(0);
  });

  it("lets the user correct invalid JSON and then succeed", async () => {
    const { user } = await analyse(invalidJsonText);
    expect(await screen.findByRole("alert")).toHaveTextContent(errorCopy.invalid_json.title);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(await screen.findByRole("heading", { name: copy.totalsTitle })).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("distinguishes an empty result from invalid input", async () => {
    await analyse(emptyResultJson);
    expect(await screen.findByText(copy.emptyResultTitle)).toBeInTheDocument();
    expect(screen.queryByText(errorCopy.invalid_json.title)).not.toBeInTheDocument();
  });

  it("calls out incomplete evidence and does not assert a removal", async () => {
    await analyse(missingPageJson);
    expect(await screen.findByText(copy.incompleteTitle)).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: copy.summaryTab })).toHaveAttribute("aria-selected", "true");
    expect(screen.queryByText("Removed")).not.toBeInTheDocument();
    expect(screen.getAllByText("Unknown absence").length).toBeGreaterThan(0);
  });

  it("refuses a secret seed and never renders it", async () => {
    const { container } = await analyse(secretSeed);
    expect(await screen.findByRole("alert")).toHaveTextContent(errorCopy.secret_rejected.title);
    expect(container.textContent).not.toContain(secretSeed);
  });

  it("resets without retaining old results", async () => {
    const { user } = renderFeature(<StorageTrendsPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByRole("heading", { name: copy.totalsTitle });
    await user.click(screen.getByRole("button", { name: copy.reset }));
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
    expect(screen.queryByText(copy.totalsTitle)).not.toBeInTheDocument();
    expect(screen.getByLabelText(copy.formLabel)).toHaveValue("");
  });

  it("moves between summary and detail with the keyboard", async () => {
    const { user } = renderFeature(<StorageTrendsPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));
    const summary = await screen.findByRole("tab", { name: copy.summaryTab });
    summary.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: copy.detailTab })).toHaveAttribute("aria-selected", "true");
  });
});
