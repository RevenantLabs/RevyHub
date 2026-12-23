import { describe, expect, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { RecipientReadinessPanel } from "@/features/recipient-readiness/components/RecipientReadinessPanel";
import { copy, errorCopy, verdictCopy } from "@/features/recipient-readiness/copy";
import {
  emptyPaymentsJson,
  invalidAmountJson,
  sampleJson,
  secretDestinationJson
} from "@/features/recipient-readiness/fixtures/recipientReadiness.fixture";
import { secretSeed } from "@/features/recipient-readiness/fixtures/accounts.fixture";

type User = ReturnType<typeof renderFeature>["user"];

async function pasteAndReview(user: User, json: string) {
  await user.click(screen.getByLabelText(copy.formLabel));
  await user.paste(json);
  await user.click(screen.getByRole("button", { name: copy.submit }));
}

describe("RecipientReadinessPanel", () => {
  it("shows the empty state before any input", () => {
    renderFeature(<RecipientReadinessPanel />);
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
  });

  it("announces empty submit as invalid input", async () => {
    const { user } = renderFeature(<RecipientReadinessPanel />);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(await screen.findByRole("alert")).toHaveTextContent(errorCopy.empty_input.title);
  });

  it("loads the sample, shows incomplete evidence, and exposes detail findings", async () => {
    const { user } = renderFeature(<RecipientReadinessPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    expect(screen.getByLabelText(copy.formLabel)).toHaveValue(sampleJson);
    await user.click(screen.getByRole("button", { name: copy.submit }));

    expect(await screen.findByRole("heading", { name: copy.summaryTitle })).toBeInTheDocument();
    expect(screen.getAllByText(copy.kindIncomplete).length).toBeGreaterThan(0);

    await user.click(screen.getByRole("tab", { name: copy.detailTab }));
    expect(screen.getByText(verdictCopy.capacity_shortfall)).toBeInTheDocument();
    expect(screen.getByText(verdictCopy.authorization_blocker)).toBeInTheDocument();
    expect(screen.getAllByText(verdictCopy.missing_snapshot).length).toBeGreaterThan(0);
  });

  it("lets the user replace the sample with their own input", async () => {
    const { user } = renderFeature(<RecipientReadinessPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    await user.clear(screen.getByLabelText(copy.formLabel));
    await user.paste(emptyPaymentsJson);
    await user.click(screen.getByRole("button", { name: copy.submit }));

    expect((await screen.findAllByText(copy.emptyResultTitle)).length).toBeGreaterThan(0);
    expect(screen.queryByText(verdictCopy.capacity_shortfall)).not.toBeInTheDocument();
  });

  it("resets without retaining old results", async () => {
    const { user } = renderFeature(<RecipientReadinessPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(await screen.findByRole("heading", { name: copy.summaryTitle })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: copy.reset }));
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: copy.summaryTitle })).not.toBeInTheDocument();
    expect(screen.getByLabelText(copy.formLabel)).toHaveValue("");
  });

  it("shows a row reference for an invalid amount and allows correction", async () => {
    const { user } = renderFeature(<RecipientReadinessPanel />);
    await pasteAndReview(user, invalidAmountJson);
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(errorCopy.invalid_amount.title);
    expect(alert).toHaveTextContent(copy.issueRow(1));
    expect(screen.getByLabelText(copy.formLabel)).toHaveAttribute("aria-invalid", "true");

    await user.clear(screen.getByLabelText(copy.formLabel));
    await user.paste(sampleJson);
    await user.click(screen.getByRole("button", { name: copy.submit }));
    expect(await screen.findByRole("heading", { name: copy.summaryTitle })).toBeInTheDocument();
  });

  it("never renders a pasted secret key in the result", async () => {
    const { user } = renderFeature(<RecipientReadinessPanel />);
    await pasteAndReview(user, secretDestinationJson);
    expect(await screen.findByRole("alert")).toHaveTextContent(errorCopy.secret_key.title);
    expect(screen.getByRole("alert").textContent ?? "").not.toContain(secretSeed);
  });

  it("moves between summary and detail with the keyboard", async () => {
    const { user } = renderFeature(<RecipientReadinessPanel />);
    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    await user.click(screen.getByRole("button", { name: copy.submit }));
    await screen.findByRole("tab", { name: copy.summaryTab });

    screen.getByRole("tab", { name: copy.summaryTab }).focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: copy.detailTab })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText(copy.indexTitle)).toBeVisible();
  });
});
