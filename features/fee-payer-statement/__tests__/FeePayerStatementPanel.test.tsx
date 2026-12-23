import { describe, expect, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { FeePayerStatementPanel } from "@/features/fee-payer-statement/components/FeePayerStatementPanel";
import { copy, errorCopy } from "@/features/fee-payer-statement/copy";
import {
  emptyJson,
  invalidHashJson,
  missingFeeJson,
  sampleJson,
  secretSeed
} from "@/features/fee-payer-statement/fixtures/feePayerStatement.fixture";

type User = ReturnType<typeof renderFeature>["user"];

async function pasteAndSubmit(user: User, value: string) {
  await user.click(screen.getByLabelText(copy.formLabel));
  await user.paste(value);
  await user.click(screen.getByRole("button", { name: copy.submit }));
}

describe("FeePayerStatementPanel", () => {
  it("shows the empty state and annotated sample before any input", () => {
    renderFeature(<FeePayerStatementPanel />);
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
    expect(screen.getByText(copy.sampleTitle)).toBeInTheDocument();
    expect(screen.getByText(copy.sampleExpectedBody)).toBeInTheDocument();
  });

  it("loads the sample, builds the statement, then clears old results on reset", async () => {
    const { user } = renderFeature(<FeePayerStatementPanel />);

    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    expect(screen.getByLabelText(copy.formLabel)).toHaveValue(sampleJson);

    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(await screen.findByText(copy.summaryTitle)).toBeInTheDocument();
    expect(screen.getByText(copy.summaryKindComplete)).toBeInTheDocument();
    expect(screen.getAllByText(/700 stroops/).length).toBeGreaterThan(0);

    await user.click(screen.getByRole("button", { name: copy.reset }));
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
    expect(screen.queryByText(copy.summaryTitle)).not.toBeInTheDocument();
    expect(screen.getByLabelText(copy.formLabel)).toHaveValue("");
  });

  it("lets the user replace the sample with their own input", async () => {
    const { user } = renderFeature(<FeePayerStatementPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByText(copy.summaryTitle);

    await user.clear(screen.getByLabelText(copy.formLabel));
    await pasteAndSubmit(user, emptyJson);

    expect(await screen.findByText(copy.emptyResultTitle)).toBeInTheDocument();
    expect(screen.queryByText(/700 stroops/)).not.toBeInTheDocument();
  });

  it("shows a row and field reference for invalid input", async () => {
    const { user } = renderFeature(<FeePayerStatementPanel />);
    await pasteAndSubmit(user, invalidHashJson);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(errorCopy.invalid_records.title);
    expect(alert).toHaveTextContent("Row 1, field hash");
  });

  it("corrects invalid input and then shows the statement", async () => {
    const { user } = renderFeature(<FeePayerStatementPanel />);
    await pasteAndSubmit(user, invalidHashJson);
    await screen.findByRole("alert");

    await user.clear(screen.getByLabelText(copy.formLabel));
    await pasteAndSubmit(user, sampleJson);
    expect(await screen.findByText(copy.summaryTitle)).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("distinguishes incomplete evidence from invalid input", async () => {
    const { user } = renderFeature(<FeePayerStatementPanel />);
    await pasteAndSubmit(user, missingFeeJson);

    expect(await screen.findByText(copy.summaryKindIncomplete)).toBeInTheDocument();
    expect(screen.getAllByText(copy.summaryNotTotalled).length).toBeGreaterThan(0);
    expect(screen.getAllByText(copy.incompleteTitle).length).toBeGreaterThan(0);
    expect(screen.queryByText(errorCopy.invalid_records.title)).not.toBeInTheDocument();
    expect(screen.queryByText(/0 stroops/)).not.toBeInTheDocument();
  });

  it("never renders a pasted secret key", async () => {
    const { user } = renderFeature(<FeePayerStatementPanel />);
    await pasteAndSubmit(user, secretSeed);

    expect(await screen.findByRole("alert")).toHaveTextContent(errorCopy.secret_key.title);
    expect(document.body.textContent ?? "").not.toContain(secretSeed);
  });
});
