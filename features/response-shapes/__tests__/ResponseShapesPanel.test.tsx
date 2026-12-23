import { describe, expect, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { ResponseShapesPanel } from "@/features/response-shapes/components/ResponseShapesPanel";
import { copy, errorCopy, kindLabels } from "@/features/response-shapes/copy";
import {
  annotatedSampleText,
  identicalBundleText
} from "@/features/response-shapes/fixtures/responseShapes.fixture";
import { malformedJson, secretSeed } from "@/features/response-shapes/fixtures/boundary.fixture";

async function compare(text: string) {
  const view = renderFeature(<ResponseShapesPanel />);
  await view.user.clear(screen.getByLabelText(copy.bundleLabel));
  await view.user.click(screen.getByLabelText(copy.bundleLabel));
  await view.user.paste(text);
  await view.user.click(screen.getByRole("button", { name: copy.submit }));
  return view;
}

describe("ResponseShapesPanel", () => {
  it("renders the empty state, expected output and labelled input", () => {
    renderFeature(<ResponseShapesPanel />);
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
    expect(screen.getByText(copy.expectedTitle)).toBeInTheDocument();
    expect(screen.getByLabelText(copy.bundleLabel)).toHaveAccessibleDescription(copy.bundleHint);
  });

  it("loads the annotated sample without keeping a previous result", async () => {
    const { user } = await compare(identicalBundleText);
    expect(await screen.findByText(copy.emptyResultTitle)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
    expect(screen.queryByText(copy.emptyResultTitle)).not.toBeInTheDocument();
    expect(screen.getByLabelText(copy.bundleLabel)).toHaveValue(annotatedSampleText);
  });

  it("shows sampled findings from the annotated sample", async () => {
    const { user } = renderFeature(<ResponseShapesPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));

    expect(await screen.findByText(copy.incompleteTitle)).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: copy.comparisonTab }));
    expect(screen.getByText("paging_token")).toBeInTheDocument();
    expect(screen.getByText("home_domain")).toBeInTheDocument();
    expect(screen.getAllByText(kindLabels.newly_observed).length).toBeGreaterThan(0);
    expect(screen.queryByText(copy.disclaimer)).not.toBeInTheDocument();
  });

  it("announces invalid JSON once and recovers after correction", async () => {
    const { user } = await compare(malformedJson);
    const alerts = await screen.findAllByRole("alert");
    expect(alerts).toHaveLength(1);
    expect(alerts[0]).toHaveTextContent(errorCopy.malformed_json.title);
    expect(screen.getByLabelText(copy.bundleLabel)).toHaveAttribute("aria-invalid", "true");

    await user.clear(screen.getByLabelText(copy.bundleLabel));
    await user.click(screen.getByLabelText(copy.bundleLabel));
    await user.paste(identicalBundleText);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(await screen.findByText(copy.emptyResultTitle)).toBeInTheDocument();
  });

  it("refuses a secret key without rendering it", async () => {
    const { container } = await compare(secretSeed);
    expect(await screen.findByRole("alert")).toHaveTextContent(errorCopy.secret_key.title);
    expect(container.textContent ?? "").not.toContain(secretSeed);
    expect(screen.getByLabelText(copy.bundleLabel)).toHaveValue("");
  });

  it("reset clears the field and the previous result", async () => {
    const { user } = await compare(identicalBundleText);
    expect(await screen.findByText(copy.emptyResultTitle)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: copy.reset }));
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
    expect(screen.getByLabelText(copy.bundleLabel)).toHaveValue("");
    expect(screen.queryByText(copy.emptyResultTitle)).not.toBeInTheDocument();
  });

  it("lets a keyboard user move between summary and detail views", async () => {
    const { user } = await compare(identicalBundleText);
    expect(await screen.findByText(copy.overviewTitle)).toBeInTheDocument();
    const summary = screen.getByRole("tab", { name: copy.summaryTab });
    summary.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: copy.samplingTab })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText(copy.samplingTitle)).toBeInTheDocument();
  });
});
