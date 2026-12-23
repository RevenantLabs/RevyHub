import { describe, expect, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { PoolPriceBoundsPanel } from "@/features/pool-price-bounds/components/PoolPriceBoundsPanel";
import { copy, errorCopy } from "@/features/pool-price-bounds/copy";
import {
  annotatedSampleJson,
  expectedSample,
  reversedBoundsJson,
  secretSeed
} from "@/features/pool-price-bounds/fixtures/poolPriceBounds.fixture";

describe("PoolPriceBoundsPanel", () => {
  it("renders the empty state before any input", () => {
    renderFeature(<PoolPriceBoundsPanel />);
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
  });

  it("loads the annotated sample, shows the expected ratio, and resets", async () => {
    const { user } = renderFeature(<PoolPriceBoundsPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    expect(screen.getByLabelText(copy.formLabel)).toHaveValue(annotatedSampleJson);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect((await screen.findAllByText(copy.withinRange, { exact: false })).length).toBeGreaterThan(0);
    expect(screen.getAllByText(expectedSample.observed, { exact: false }).length).toBeGreaterThan(0);
    await user.click(screen.getByRole("button", { name: copy.reset }));
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
    expect(screen.queryByText(copy.withinRange, { exact: false })).not.toBeInTheDocument();
    expect(screen.getByLabelText(copy.formLabel)).toHaveValue("");
  });

  it("shows field-referenced errors and lets the user correct invalid input", async () => {
    const { user } = renderFeature(<PoolPriceBoundsPanel />);
    await user.click(screen.getByLabelText(copy.formLabel));
    await user.paste(reversedBoundsJson);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(await screen.findByRole("alert")).toHaveTextContent(errorCopy.reversed_bounds.title);
    expect(screen.getByText("deposit.minPrice", { exact: false })).toBeInTheDocument();

    await user.clear(screen.getByLabelText(copy.formLabel));
    await user.click(screen.getByLabelText(copy.formLabel));
    await user.paste(annotatedSampleJson);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect((await screen.findAllByText(copy.withinRange, { exact: false })).length).toBeGreaterThan(0);
  });

  it("never renders a pasted secret seed", async () => {
    const { user } = renderFeature(<PoolPriceBoundsPanel />);
    await user.click(screen.getByLabelText(copy.formLabel));
    await user.paste(secretSeed);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(await screen.findByRole("alert")).toHaveTextContent(errorCopy.secret_key_rejected.title);
    expect(document.body.textContent).not.toContain(secretSeed);
    expect(screen.getByLabelText(copy.formLabel)).toHaveValue("");
  });

  it("moves between summary and detail with the keyboard", async () => {
    const { user } = renderFeature(<PoolPriceBoundsPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));
    const summary = await screen.findByRole("tab", { name: copy.summaryTab });
    summary.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: copy.detailTab })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText(copy.boundsTitle)).toBeInTheDocument();
  });
});
