import { describe, expect, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { ReturnValueDiffPanel } from "@/features/return-value-diff/components/ReturnValueDiffPanel";
import { copy, errorCopy } from "@/features/return-value-diff/copy";
import {
  failedCapture,
  i32Capture,
  sampleAfter,
  sampleBefore,
  secretSeed,
  unsupportedCapture,
  voidCapture
} from "@/features/return-value-diff/fixtures/returnValueDiff.fixture";
import { malformedJson } from "@/features/return-value-diff/fixtures/boundary.fixture";

async function fillAndCompare(before: string, after: string) {
  const view = renderFeature(<ReturnValueDiffPanel />);
  await view.user.click(screen.getByLabelText(copy.beforeLabel));
  await view.user.paste(before);
  await view.user.click(screen.getByLabelText(copy.afterLabel));
  await view.user.paste(after);
  await view.user.click(screen.getByRole("button", { name: copy.submit }));
  return view;
}

describe("ReturnValueDiffPanel", () => {
  it("renders the empty state before any input", () => {
    renderFeature(<ReturnValueDiffPanel />);
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
    expect(screen.getByLabelText(copy.beforeLabel)).toHaveAccessibleDescription(copy.beforeHint);
  });

  it("shows a field error when submitted empty", async () => {
    const { user } = renderFeature(<ReturnValueDiffPanel />);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(await screen.findByRole("alert")).toHaveTextContent(errorCopy.empty_input.description);
    expect(screen.getByLabelText(copy.beforeLabel)).toHaveAttribute("aria-invalid", "true");
  });

  it("loads the annotated sample and shows the expected type change", async () => {
    const { user } = renderFeature(<ReturnValueDiffPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    expect(screen.getByText(copy.sampleNote)).toBeInTheDocument();
    expect(screen.getByLabelText(copy.beforeLabel)).toHaveValue(sampleBefore);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(await screen.findByText(copy.differencesTitle)).toBeInTheDocument();
    expect(screen.getAllByText(/Type changed/).length).toBeGreaterThan(0);
    expect(screen.getByLabelText(copy.afterLabel)).toHaveValue(sampleAfter);
  });

  it("lets the user correct invalid JSON and then compare", async () => {
    const { user } = await fillAndCompare(malformedJson, i32Capture);
    expect(await screen.findByRole("alert")).toBeInTheDocument();

    await user.clear(screen.getByLabelText(copy.beforeLabel));
    await user.click(screen.getByLabelText(copy.beforeLabel));
    await user.paste(i32Capture);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(await screen.findByText(copy.identicalTitle)).toBeInTheDocument();
  });

  it("distinguishes a failed simulation from an empty return", async () => {
    await fillAndCompare(failedCapture, voidCapture);
    expect(await screen.findByText(copy.failedVsEmptyTitle)).toBeInTheDocument();
  });

  it("calls out incomplete evidence for an unsupported variant", async () => {
    await fillAndCompare(i32Capture, unsupportedCapture);
    expect(await screen.findByText(copy.incompleteTitle)).toBeInTheDocument();
  });

  it("refuses a secret seed and never renders it", async () => {
    const { container } = await fillAndCompare(secretSeed, i32Capture);
    expect(await screen.findByRole("alert")).toHaveTextContent(errorCopy.secret_key.description);
    expect(container.textContent).not.toContain(secretSeed);
    expect(screen.getByLabelText(copy.beforeLabel)).toHaveValue("");
  });

  it("renders pasted markup as inert text", async () => {
    const marked = `{
      "status": "success",
      "retval": { "scvString": "<img src=x onerror=alert(1)>" }
    }`;
    const { container } = await fillAndCompare(marked, marked);
    expect((await screen.findAllByText(/<img src=x onerror=alert\(1\)>/)).length).toBeGreaterThan(0);
    expect(container.querySelector("img")).toBeNull();
  });

  it("reset clears fields and previous results", async () => {
    const { user } = renderFeature(<ReturnValueDiffPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(await screen.findByText(copy.differencesTitle)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: copy.reset }));
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
    expect(screen.queryByText(copy.differencesTitle)).not.toBeInTheDocument();
    expect(screen.getByLabelText(copy.beforeLabel)).toHaveValue("");
  });
});
