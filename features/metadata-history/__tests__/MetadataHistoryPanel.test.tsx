import { describe, expect, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { MetadataHistoryPanel } from "@/features/metadata-history/components/MetadataHistoryPanel";
import { copy, errorCopy } from "@/features/metadata-history/copy";
import { secretSeed } from "@/features/metadata-history/fixtures/metadataHistory.fixture";

describe("MetadataHistoryPanel", () => {
  it("renders the empty state before any input", () => {
    renderFeature(<MetadataHistoryPanel />);
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
  });

  it("shows a validation error when submitted empty", async () => {
    const { user } = renderFeature(<MetadataHistoryPanel />);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.getByText(errorCopy.empty_input.description)).toBeInTheDocument();
  });

  it("loads the annotated sample and shows field changes", async () => {
    const { user } = renderFeature(<MetadataHistoryPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    expect(await screen.findByText(copy.resultTitle)).toBeInTheDocument();
    expect(screen.getByText(copy.changesTitle)).toBeInTheDocument();
    expect(screen.getByText(copy.snapshotsTitle)).toBeInTheDocument();
    expect(screen.getByRole("listbox", { name: copy.summaryTitle })).toBeInTheDocument();
  });

  it("resets without retaining old results", async () => {
    const { user } = renderFeature(<MetadataHistoryPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    expect(await screen.findByText(copy.resultTitle)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: copy.reset }));
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
    expect(screen.queryByText(copy.resultTitle)).not.toBeInTheDocument();
    expect(screen.getByLabelText(copy.formLabel)).toHaveValue("");
  });

  it("lets the reviewer replace the sample with their own input", async () => {
    const { user } = renderFeature(<MetadataHistoryPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    expect(await screen.findByText(copy.resultTitle)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: copy.replaceInput }));
    expect(screen.getByLabelText(copy.formLabel)).toHaveValue("");
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
  });

  it("corrects invalid JSON after a failed submit", async () => {
    const { user } = renderFeature(<MetadataHistoryPanel />);
    await user.click(screen.getByLabelText(copy.formLabel));
    await user.paste("{");
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(await screen.findByRole("alert")).toHaveTextContent(errorCopy.invalid_json.title);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    expect(await screen.findByText(copy.resultTitle)).toBeInTheDocument();
  });

  it("rejects a secret seed without echoing it", async () => {
    const { user } = renderFeature(<MetadataHistoryPanel />);
    await user.click(screen.getByLabelText(copy.formLabel));
    await user.paste(secretSeed);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(await screen.findByRole("alert")).toHaveTextContent(errorCopy.secret_rejected.title);
    expect(document.body.textContent).not.toContain(secretSeed);
  });
});
