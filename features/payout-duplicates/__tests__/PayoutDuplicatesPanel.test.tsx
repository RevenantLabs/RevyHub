import { describe, expect, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { PayoutDuplicatesPanel } from "@/features/payout-duplicates/components/PayoutDuplicatesPanel";
import { copy, errorCopy } from "@/features/payout-duplicates/copy";
import {
  annotatedSampleJson,
  expectedSample,
  reversedAmountJson,
  secretSeed
} from "@/features/payout-duplicates/fixtures/payoutDuplicates.fixture";

describe("PayoutDuplicatesPanel", () => {
  it("renders the empty state before any input", () => {
    renderFeature(<PayoutDuplicatesPanel />);
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
  });

  it("loads the annotated sample, shows the expected counts, and resets", async () => {
    const { user } = renderFeature(<PayoutDuplicatesPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    expect(screen.getByLabelText(copy.formLabel)).toHaveValue(annotatedSampleJson);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(await screen.findByRole("tab", { name: copy.summaryTab })).toBeInTheDocument();
    expect(
      screen.getByText(
        `${copy.exactCountLabel}: ${expectedSample.exactMatches}. ${copy.conflictCountLabel}: ${expectedSample.referenceConflicts}. ${copy.repeatCountLabel}: ${expectedSample.intentionalRepeats}.`,
        { exact: false }
      )
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: copy.reset }));
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
    expect(screen.queryByText(copy.resultTitle)).not.toBeInTheDocument();
    expect(screen.getByLabelText(copy.formLabel)).toHaveValue("");
  });

  it("shows field-referenced errors and lets the user correct invalid input", async () => {
    const { user } = renderFeature(<PayoutDuplicatesPanel />);
    await user.click(screen.getByLabelText(copy.formLabel));
    await user.paste(reversedAmountJson);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(await screen.findByRole("alert")).toHaveTextContent(errorCopy.invalid_amount.title);
    expect(screen.getByText("earlier.rows[0].amount", { exact: false })).toBeInTheDocument();

    await user.clear(screen.getByLabelText(copy.formLabel));
    await user.click(screen.getByLabelText(copy.formLabel));
    await user.paste(annotatedSampleJson);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(await screen.findByRole("heading", { name: copy.exactMatchTitle })).toBeInTheDocument();
  });

  it("never renders a pasted secret seed", async () => {
    const { user } = renderFeature(<PayoutDuplicatesPanel />);
    await user.click(screen.getByLabelText(copy.formLabel));
    await user.paste(secretSeed);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(await screen.findByRole("alert")).toHaveTextContent(errorCopy.secret_key_rejected.title);
    expect(document.body.textContent).not.toContain(secretSeed);
    expect(screen.getByLabelText(copy.formLabel)).toHaveValue("");
  });

  it("moves between summary and detail with the keyboard", async () => {
    const { user } = renderFeature(<PayoutDuplicatesPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));
    const summary = await screen.findByRole("tab", { name: copy.summaryTab });
    summary.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: copy.detailTab })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText(copy.fingerprintTitle)).toBeInTheDocument();
  });
});
