import { describe, expect, it, vi } from "vitest";
import { renderFeature, screen } from "@/core/testing/render";
import { act, fireEvent } from "@testing-library/react";
import { LedgerContinuityPanel } from "@/features/ledger-continuity/components/LedgerContinuityPanel";
import { copy } from "@/features/ledger-continuity/copy";
describe("LedgerContinuityPanel", () => {
  it("builds the sample report while fetch is unavailable", async () => {
    const fetch = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("offline"));
    try {
      const { user } = renderFeature(<LedgerContinuityPanel />);
      await user.click(screen.getByRole("button", { name: copy.sample }));
      await user.click(screen.getByRole("button", { name: copy.analyze }));
      expect(await screen.findByText(copy.summaryTitle)).toBeInTheDocument();
      expect(fetch).not.toHaveBeenCalled();
    } finally { fetch.mockRestore(); }
  });
  it("rejects and clears a seed-like value without echoing it", () => {
    renderFeature(<LedgerContinuityPanel />);
    const seed = "S" + "A".repeat(55);
    fireEvent.change(screen.getByLabelText(copy.formLabel), { target: { value: seed } });
    expect(screen.getByRole("alert")).toHaveTextContent("seed-like");
    expect(screen.getByLabelText(copy.formLabel)).toHaveValue("");
    expect(document.body.textContent).not.toContain(seed);
  });
  it("opens source details from a finding link", async () => {
    const { user } = renderFeature(<LedgerContinuityPanel />);
    await user.click(screen.getByRole("button", { name: copy.sample }));
    await user.click(screen.getByRole("button", { name: copy.analyze }));
    const detail = document.getElementById("header-testnet-102") as HTMLDetailsElement;
    expect(detail.open).toBe(false);
    await user.click(screen.getAllByRole("link", { name: "Sequence 102" })[0]);
    expect(detail.open).toBe(true);
  });
  it("does not restore a file that finishes reading after reset", async () => {
    const { user } = renderFeature(<LedgerContinuityPanel />);
    let finishRead!: (value: string) => void;
    const file = new File(["placeholder"], "headers.json", { type: "application/json" });
    Object.defineProperty(file, "text", { value: () => new Promise<string>((resolve) => { finishRead = resolve; }) });
    fireEvent.change(screen.getByLabelText(copy.fileLabel), { target: { files: [file] } });
    await user.click(screen.getByRole("button", { name: copy.reset }));
    await act(async () => { finishRead("[]"); });
    expect(screen.getByLabelText(copy.formLabel)).toHaveValue("");
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
  });
  it("corrects invalid input with sample and clears old results on edit and reset", async () => {
    const { user } = renderFeature(<LedgerContinuityPanel />);
    fireEvent.change(screen.getByLabelText(copy.formLabel), { target: { value: "{" } });
    await user.click(screen.getByRole("button", { name: copy.analyze }));
    expect(await screen.findByRole("alert")).toHaveTextContent("valid JSON");
    await user.click(screen.getByRole("button", { name: copy.sample }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: copy.analyze }));
    expect(await screen.findByText(copy.summaryTitle)).toBeInTheDocument();
    expect(screen.getByText(copy.incomplete)).toBeInTheDocument();
    await user.clear(screen.getByLabelText(copy.formLabel));
    expect(screen.queryByText(copy.summaryTitle)).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(copy.formLabel), { target: { value: "[]" } });
    await user.click(screen.getByRole("button", { name: copy.analyze }));
    expect(await screen.findByText(copy.empty)).toBeInTheDocument();
    expect(screen.queryByText(copy.incomplete)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: copy.reset }));
    expect(screen.getByText(copy.emptyTitle)).toBeInTheDocument();
    expect(screen.getByLabelText(copy.formLabel)).toHaveValue("");
  });
});
