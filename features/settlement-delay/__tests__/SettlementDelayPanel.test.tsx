import { describe, expect, it } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { SettlementDelayPanel } from "@/features/settlement-delay/components/SettlementDelayPanel";
import { copy, errorCopy, outcomeCopy } from "@/features/settlement-delay/copy";
import { annotatedSampleJson } from "@/features/settlement-delay/fixtures/annotated-sample.fixture";
import {
  emptyJson,
  invalidHashJson,
  missingJson,
  secretSeed,
  singleJson
} from "@/features/settlement-delay/fixtures/settlementDelay.fixture";

type User = ReturnType<typeof renderFeature>["user"];

async function pasteAndRun(user: User, json: string) {
  await user.click(screen.getByLabelText(copy.formLabel));
  await user.paste(json);
  await user.click(screen.getByRole("button", { name: copy.submit }));
}

describe("SettlementDelayPanel", () => {
  it("shows the empty state before anything is checked", () => {
    renderFeature(<SettlementDelayPanel />);

    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
    expect(screen.queryByText(copy.summaryTitle)).not.toBeInTheDocument();
  });

  it("loads the annotated sample and reports expected percentiles", async () => {
    const { user } = renderFeature(<SettlementDelayPanel />);

    await user.click(screen.getByRole("button", { name: copy.loadSample }));
    expect(screen.getByLabelText(copy.formLabel)).toHaveValue(annotatedSampleJson);

    await user.click(screen.getByRole("button", { name: copy.submit }));

    expect(await screen.findByText(outcomeCopy.incomplete.title)).toBeInTheDocument();
    expect(screen.getAllByText("3000 ms").length).toBeGreaterThan(0);
    expect(screen.getByText(copy.sourceSample)).toBeInTheDocument();
    expect(screen.getByText(copy.joinTitle)).toBeInTheDocument();
  });

  it("replaces a previous result when new input is submitted", async () => {
    const { user } = renderFeature(<SettlementDelayPanel />);

    await pasteAndRun(user, annotatedSampleJson);
    expect(await screen.findByText(outcomeCopy.incomplete.title)).toBeInTheDocument();

    await user.clear(screen.getByLabelText(copy.formLabel));
    await user.paste(singleJson);
    await user.click(screen.getByRole("button", { name: copy.submit }));

    expect(await screen.findByText(outcomeCopy.complete.title)).toBeInTheDocument();
    expect(screen.queryByText(outcomeCopy.incomplete.title)).not.toBeInTheDocument();
  });

  it("shows an empty result separately from invalid input", async () => {
    const { user } = renderFeature(<SettlementDelayPanel />);

    await pasteAndRun(user, emptyJson);

    expect(await screen.findByText(outcomeCopy.empty.title)).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("shows incomplete evidence for a missing confirmation", async () => {
    const { user } = renderFeature(<SettlementDelayPanel />);

    await pasteAndRun(user, missingJson);

    expect(await screen.findByText(outcomeCopy.incomplete.title)).toBeInTheDocument();
    expect(screen.getByText(copy.statusMissing)).toBeInTheDocument();
  });

  it("announces a row and field reference for invalid input", async () => {
    const { user } = renderFeature(<SettlementDelayPanel />);

    await pasteAndRun(user, invalidHashJson);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(errorCopy.invalid_records.title);
    expect(alert).toHaveTextContent("submissions row 1, field hash");
  });

  it("lets the user correct invalid input and then succeed", async () => {
    const { user } = renderFeature(<SettlementDelayPanel />);

    await pasteAndRun(user, invalidHashJson);
    expect(await screen.findByRole("alert")).toBeInTheDocument();

    await user.clear(screen.getByLabelText(copy.formLabel));
    await user.paste(singleJson);
    await user.click(screen.getByRole("button", { name: copy.submit }));

    expect(await screen.findByText(outcomeCopy.complete.title)).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("never renders a secret key", async () => {
    const { user } = renderFeature(<SettlementDelayPanel />);

    await user.click(screen.getByLabelText(copy.formLabel));
    await user.paste(secretSeed);
    await user.click(screen.getByRole("button", { name: copy.submit }));

    expect(await screen.findByText(errorCopy.secret_key_rejected.title)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: copy.reset }));
    expect(document.body.textContent ?? "").not.toContain(secretSeed);
  });

  it("returns to the empty state when reset", async () => {
    const { user } = renderFeature(<SettlementDelayPanel />);

    await pasteAndRun(user, singleJson);
    expect(await screen.findByRole("heading", { name: copy.summaryTitle })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: copy.reset }));

    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
    expect(screen.queryByText(copy.summaryTitle)).not.toBeInTheDocument();
    expect(screen.getByLabelText(copy.formLabel)).toHaveValue("");
  });
});
